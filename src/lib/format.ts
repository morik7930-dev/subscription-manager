import { Subscription } from "./types";
import { INTL_LOCALE, Locale } from "./i18n/dictionaries";

export function formatMoney(amount: number, currency: string, locale: Locale = "ja"): string {
  const intlLocale = INTL_LOCALE[locale];
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "JPY" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount.toLocaleString(intlLocale)} ${currency}`;
  }
}

export function monthlyAmount(sub: Pick<Subscription, "price" | "billing_cycle">): number {
  return sub.billing_cycle === "yearly" ? sub.price / 12 : sub.price;
}

export function yearlyAmount(sub: Pick<Subscription, "price" | "billing_cycle">): number {
  return sub.billing_cycle === "yearly" ? sub.price : sub.price * 12;
}

export interface CurrencyTotal {
  currency: string;
  monthly: number;
  yearly: number;
}

export function totalsByCurrency(subs: Subscription[]): CurrencyTotal[] {
  const map = new Map<string, CurrencyTotal>();
  for (const sub of subs) {
    const cur = map.get(sub.currency) ?? { currency: sub.currency, monthly: 0, yearly: 0 };
    cur.monthly += monthlyAmount(sub);
    cur.yearly += yearlyAmount(sub);
    map.set(sub.currency, cur);
  }
  return [...map.values()].sort((a, b) => b.monthly - a.monthly);
}

export interface CategoryTotal {
  category: string;
  monthly: number;
  currency: string;
}

export function totalsByCategory(subs: Subscription[], uncategorizedLabel = "未分類"): CategoryTotal[] {
  const map = new Map<string, CategoryTotal>();
  for (const sub of subs) {
    const key = `${sub.category ?? uncategorizedLabel}__${sub.currency}`;
    const cur = map.get(key) ?? { category: sub.category ?? uncategorizedLabel, monthly: 0, currency: sub.currency };
    cur.monthly += monthlyAmount(sub);
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => b.monthly - a.monthly);
}
