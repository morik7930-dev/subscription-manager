import { Purchase, Subscription } from "./types";
import { totalsByCurrency } from "./format";

export function monthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // "YYYY-MM"
}

function shiftMonthKey(key: string, delta: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export interface MonthlyBreakdown {
  month: string;
  subscriptionTotal: number;
  oneTimeTotal: number;
  total: number;
}

export function monthlyBreakdown(
  purchases: Purchase[],
  currency: string,
  monthsBack = 6
): MonthlyBreakdown[] {
  const current = currentMonthKey();
  const months: string[] = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    months.push(shiftMonthKey(current, -i));
  }

  const byMonth = new Map<string, MonthlyBreakdown>();
  for (const m of months) {
    byMonth.set(m, { month: m, subscriptionTotal: 0, oneTimeTotal: 0, total: 0 });
  }

  for (const p of purchases) {
    if (p.currency !== currency) continue;
    const key = monthKey(p.purchased_date);
    const entry = byMonth.get(key);
    if (!entry) continue; // outside the window
    if (p.kind === "subscription") entry.subscriptionTotal += p.amount;
    else entry.oneTimeTotal += p.amount;
    entry.total += p.amount;
  }

  return months.map((m) => byMonth.get(m)!);
}

export interface MonthComparison {
  currency: string;
  currentMonth: string;
  currentTotal: number;
  previousTotal: number;
  delta: number;
}

export function compareToLastMonth(purchases: Purchase[], currency: string): MonthComparison {
  const current = currentMonthKey();
  const previous = shiftMonthKey(current, -1);
  let currentTotal = 0;
  let previousTotal = 0;
  for (const p of purchases) {
    if (p.currency !== currency) continue;
    const key = monthKey(p.purchased_date);
    if (key === current) currentTotal += p.amount;
    else if (key === previous) previousTotal += p.amount;
  }
  return { currency, currentMonth: current, currentTotal, previousTotal, delta: currentTotal - previousTotal };
}

export interface YearlyForecast {
  currency: string;
  recurringYearly: number;
  oneTimeYearlyEstimate: number;
  total: number;
  oneTimeMonthsObserved: number;
}

export function forecastYearly(
  subs: Subscription[],
  purchases: Purchase[],
  currency: string
): YearlyForecast {
  const currencyTotal = totalsByCurrency(subs).find((c) => c.currency === currency);
  const recurringYearly = currencyTotal?.yearly ?? 0;

  const oneTimeByMonth = new Map<string, number>();
  for (const p of purchases) {
    if (p.currency !== currency || p.kind !== "one_time") continue;
    const key = monthKey(p.purchased_date);
    oneTimeByMonth.set(key, (oneTimeByMonth.get(key) ?? 0) + p.amount);
  }
  const monthsObserved = oneTimeByMonth.size;
  const oneTimeTotal = [...oneTimeByMonth.values()].reduce((s, v) => s + v, 0);
  const oneTimeMonthlyAvg = monthsObserved > 0 ? oneTimeTotal / monthsObserved : 0;
  const oneTimeYearlyEstimate = oneTimeMonthlyAvg * 12;

  return {
    currency,
    recurringYearly,
    oneTimeYearlyEstimate,
    total: recurringYearly + oneTimeYearlyEstimate,
    oneTimeMonthsObserved: monthsObserved,
  };
}
