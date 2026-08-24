import Papa from "papaparse";
import { BillingCycle, ImportCandidate } from "./types";

const NAME_HEADERS = ["name", "サービス名", "名前", "item", "サブスク名"];
const PRICE_HEADERS = ["price", "金額", "amount", "料金", "価格"];
const CYCLE_HEADERS = ["cycle", "billing_cycle", "周期", "支払い周期", "課金周期"];
const CATEGORY_HEADERS = ["category", "カテゴリ", "分類"];
const DATE_HEADERS = ["date", "日付", "利用日", "取引日"];
const DESC_HEADERS = ["description", "摘要", "内容", "店舗", "store", "利用先"];

const KNOWN_CATEGORIES: Record<string, string> = {
  netflix: "動画配信",
  hulu: "動画配信",
  disney: "動画配信",
  "amazon prime": "動画配信",
  "prime video": "動画配信",
  youtube: "動画配信",
  abema: "動画配信",
  spotify: "音楽",
  "apple music": "音楽",
  "amazon music": "音楽",
  "line music": "音楽",
  adobe: "クリエイティブ",
  canva: "クリエイティブ",
  capcut: "動画編集",
  "microsoft 365": "生産性",
  office365: "生産性",
  notion: "生産性",
  chatgpt: "AIアシスタント",
  openai: "AIアシスタント",
  claude: "AIアシスタント",
  gemini: "AIアシスタント",
  grok: "AIアシスタント",
  elevenlabs: "AI音声",
  midjourney: "AI画像",
  nordvpn: "VPN",
  millenvpn: "VPN",
  expressvpn: "VPN",
  dropbox: "クラウドストレージ",
  icloud: "クラウドストレージ",
  "google one": "クラウドストレージ",
  onedrive: "クラウドストレージ",
  kindle: "電子書籍",
  audible: "電子書籍/音声",
};

function guessCategory(name: string): string | null {
  const lower = name.toLowerCase();
  for (const [key, category] of Object.entries(KNOWN_CATEGORIES)) {
    if (lower.includes(key)) return category;
  }
  return null;
}

function findHeader(headers: string[], candidates: string[]): string | null {
  const lowerHeaders = headers.map((h) => h.toLowerCase().trim());
  for (const cand of candidates) {
    const idx = lowerHeaders.indexOf(cand.toLowerCase());
    if (idx !== -1) return headers[idx];
  }
  return null;
}

function normalizeDescription(desc: string): string {
  return desc
    .trim()
    .toUpperCase()
    .replace(/[0-9]{4,}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDate(raw: string): Date | null {
  const cleaned = raw.trim().replace(/\//g, "-");
  const d = new Date(cleaned);
  if (!Number.isNaN(d.getTime())) return d;
  return null;
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.-]/g, "");
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export interface DetectResult {
  mode: "direct" | "statement" | "unknown";
  candidates: ImportCandidate[];
}

export function detectCandidates(csvText: string): DetectResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });
  const rows = parsed.data;
  if (rows.length === 0) return { mode: "unknown", candidates: [] };

  const headers = parsed.meta.fields ?? [];
  const nameH = findHeader(headers, NAME_HEADERS);
  const priceH = findHeader(headers, PRICE_HEADERS);
  const cycleH = findHeader(headers, CYCLE_HEADERS);
  const categoryH = findHeader(headers, CATEGORY_HEADERS);
  const dateH = findHeader(headers, DATE_HEADERS);
  const descH = findHeader(headers, DESC_HEADERS) ?? nameH;

  // Direct subscription list format
  if (nameH && priceH && cycleH) {
    const candidates: ImportCandidate[] = [];
    for (const row of rows) {
      const name = row[nameH]?.trim();
      const price = parseAmount(row[priceH] ?? "");
      const cycleRaw = row[cycleH]?.trim().toLowerCase();
      if (!name || price === null) continue;
      const billing_cycle: BillingCycle =
        cycleRaw?.includes("year") || cycleRaw?.includes("年") ? "yearly" : "monthly";
      candidates.push({
        name,
        price,
        currency: "JPY",
        billing_cycle,
        category: (categoryH && row[categoryH]?.trim()) || guessCategory(name),
        next_billing_date: null,
        occurrences: 1,
        confidence: "high",
        source_dates: [],
      });
    }
    return { mode: "direct", candidates };
  }

  // Bank/card statement format: detect recurring charges
  if (dateH && priceH && descH) {
    interface Entry {
      date: Date;
      amount: number;
    }
    const groups = new Map<string, Entry[]>();
    for (const row of rows) {
      const desc = row[descH]?.trim();
      const amount = parseAmount(row[priceH] ?? "");
      const date = dateH ? parseDate(row[dateH] ?? "") : null;
      if (!desc || amount === null || !date) continue;
      const key = normalizeDescription(desc);
      if (!key) continue;
      const list = groups.get(key) ?? [];
      list.push({ date, amount: Math.abs(amount) });
      groups.set(key, list);
    }

    const candidates: ImportCandidate[] = [];
    for (const [key, entries] of groups) {
      if (entries.length < 2) continue;
      entries.sort((a, b) => a.date.getTime() - b.date.getTime());

      const avgAmount = entries.reduce((s, e) => s + e.amount, 0) / entries.length;
      const amountsConsistent = entries.every(
        (e) => Math.abs(e.amount - avgAmount) / avgAmount <= 0.05
      );
      if (!amountsConsistent) continue;

      const diffs: number[] = [];
      for (let i = 1; i < entries.length; i++) {
        diffs.push((entries[i].date.getTime() - entries[i - 1].date.getTime()) / 86400000);
      }
      const avgDiff = diffs.reduce((s, d) => s + d, 0) / diffs.length;

      let billing_cycle: BillingCycle | null = null;
      if (avgDiff >= 25 && avgDiff <= 40) billing_cycle = "monthly";
      else if (avgDiff >= 330 && avgDiff <= 400) billing_cycle = "yearly";
      if (!billing_cycle) continue;

      const last = entries[entries.length - 1].date;
      const next = new Date(last);
      if (billing_cycle === "monthly") next.setMonth(next.getMonth() + 1);
      else next.setFullYear(next.getFullYear() + 1);

      candidates.push({
        name: key,
        price: Math.round(avgAmount),
        currency: "JPY",
        billing_cycle,
        category: guessCategory(key),
        next_billing_date: next.toISOString().slice(0, 10),
        occurrences: entries.length,
        confidence: entries.length >= 3 ? "high" : "medium",
        source_dates: entries.map((e) => e.date.toISOString().slice(0, 10)),
      });
    }

    candidates.sort((a, b) => b.price - a.price);
    return { mode: "statement", candidates };
  }

  return { mode: "unknown", candidates: [] };
}
