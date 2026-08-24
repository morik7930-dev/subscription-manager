import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import db from "@/lib/db";
import { Recommendation, Subscription } from "@/lib/types";
import { DEFAULT_LOCALE, Locale, SUPPORTED_LOCALES } from "@/lib/i18n/dictionaries";

const MODEL = "claude-haiku-4-5";

const LANGUAGE_INSTRUCTION: Record<Locale, string> = {
  ja: "日本語で回答してください。",
  en: "Answer in English.",
  de: "Antworte auf Deutsch.",
};

const SYSTEM_PROMPT: Record<Locale, string> = {
  ja:
    "あなたはサブスクリプションのコスト削減を助けるアドバイザーです。" +
    "ユーザーが登録しているサブスクサービスについて、Web検索で得た事実にもとづき、" +
    "同等かそれに近い機能を持つ低コスト・無料の代替サービスを2〜3個調査して提案してください。" +
    "各代替案には、名称・料金・元のサービスとの違いを簡潔に書いてください。" +
    "価格や事実は検索結果の裏付けがあるものだけを書き、推測は「推測」と明記してください。" +
    "Markdown の箇条書きで、前置きや結論の長い文章は書かず簡潔にまとめてください。",
  en:
    "You are an advisor who helps users cut subscription costs. " +
    "For the subscription service the user has registered, research 2-3 lower-cost or free alternatives with similar features, based on facts found via web search. " +
    "For each alternative, briefly note its name, price, and how it differs from the original service. " +
    "Only state prices or facts backed by search results, and clearly mark any guesses as such. " +
    "Reply as a concise Markdown bullet list without a long introduction or conclusion.",
  de:
    "Du bist ein Berater, der Nutzern hilft, Abo-Kosten zu senken. " +
    "Recherchiere für den angegebenen Abo-Dienst 2-3 günstigere oder kostenlose Alternativen mit ähnlichem Funktionsumfang, basierend auf Fakten aus der Websuche. " +
    "Nenne für jede Alternative kurz Name, Preis und den Unterschied zum Originaldienst. " +
    "Nenne Preise oder Fakten nur, wenn sie durch Suchergebnisse belegt sind, und kennzeichne Vermutungen klar als solche. " +
    "Antworte als knappe Markdown-Aufzählung ohne lange Einleitung oder Schlussfolgerung.",
};

function resolveLocale(input: unknown): Locale {
  if (typeof input === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(input)) {
    return input as Locale;
  }
  return DEFAULT_LOCALE;
}

export async function GET(req: NextRequest) {
  const subscriptionId = req.nextUrl.searchParams.get("subscriptionId");
  if (!subscriptionId) {
    return NextResponse.json({ error: "subscriptionId is required" }, { status: 400 });
  }
  const rec = db
    .prepare("SELECT * FROM recommendations WHERE subscription_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(subscriptionId) as Recommendation | undefined;
  return NextResponse.json({ recommendation: rec ?? null });
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "missing_api_key" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as { subscriptionId?: number; locale?: string } | null;
  if (!body?.subscriptionId) {
    return NextResponse.json({ error: "subscriptionId is required" }, { status: 400 });
  }
  const locale = resolveLocale(body.locale);

  const sub = db.prepare("SELECT * FROM subscriptions WHERE id = ?").get(body.subscriptionId) as
    | Subscription
    | undefined;
  if (!sub) {
    return NextResponse.json({ error: "subscription not found" }, { status: 404 });
  }

  const client = new Anthropic();

  const priceLabel = `${sub.price} ${sub.currency} / ${sub.billing_cycle}`;

  let response;
  try {
    response = await client.messages.create({
      model: MODEL,
      max_tokens: 1500,
      system: `${SYSTEM_PROMPT[locale]} ${LANGUAGE_INSTRUCTION[locale]}`,
      messages: [
        {
          role: "user",
          content: `Service: ${sub.name}\nCurrent price: ${priceLabel}\nCategory: ${
            sub.category ?? "unknown"
          }\n\nResearch lower-cost alternatives for this service.`,
        },
      ],
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 4 }],
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      return NextResponse.json({ error: "invalid_api_key" }, { status: 500 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json({ error: "api_error" }, { status: 500 });
    }
    throw error;
  }

  const textParts: string[] = [];
  const citations = new Map<string, string>();
  for (const block of response.content) {
    if (block.type === "text") {
      textParts.push(block.text);
      for (const citation of block.citations ?? []) {
        if (citation.type === "web_search_result_location") {
          citations.set(citation.url, citation.title ?? citation.url);
        }
      }
    }
  }

  const content = JSON.stringify({
    text: textParts.join("\n\n"),
    citations: [...citations.entries()].map(([url, title]) => ({ url, title })),
  });

  const result = db
    .prepare("INSERT INTO recommendations (subscription_id, content) VALUES (?, ?)")
    .run(sub.id, content);

  const created = db.prepare("SELECT * FROM recommendations WHERE id = ?").get(result.lastInsertRowid) as Recommendation;

  return NextResponse.json({ recommendation: created });
}
