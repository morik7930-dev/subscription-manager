"use client";

import { Locale, SUPPORTED_LOCALES } from "@/lib/i18n/dictionaries";
import { useLocale } from "./LocaleProvider";

const LABELS: Record<Locale, string> = {
  ja: "日本語",
  en: "English",
  de: "Deutsch",
};

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
      className="cursor-pointer rounded-md border border-[var(--border-strong)] bg-[var(--surface-1)] px-2 py-1 text-sm text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
      aria-label="Language"
    >
      {SUPPORTED_LOCALES.map((l) => (
        <option key={l} value={l}>
          {LABELS[l]}
        </option>
      ))}
    </select>
  );
}
