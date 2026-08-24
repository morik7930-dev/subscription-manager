"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { Dictionary, dictionaries, INTL_LOCALE, Locale } from "@/lib/i18n/dictionaries";

interface LocaleContextValue {
  locale: Locale;
  t: Dictionary;
  intlLocale: string;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const [current, setCurrent] = useState<Locale>(locale);
  const router = useRouter();

  const setLocale = (next: Locale) => {
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    setCurrent(next);
    router.refresh();
  };

  return (
    <LocaleContext.Provider
      value={{ locale: current, t: dictionaries[current], intlLocale: INTL_LOCALE[current], setLocale }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
