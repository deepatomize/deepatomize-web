import React, { createContext, useContext, useState } from "react";
import { SITE_CONFIG } from "../config/site.config";
import type { Locale, LocalizedText } from "./translations";

interface I18nContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (entry: LocalizedText) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>(() => {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem("da_locale") : null;
    return saved === "en" || saved === "fr" ? saved : SITE_CONFIG.defaultLocale;
  });

  const updateLocale = (next: Locale) => {
    setLocale(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("da_locale", next);
      document.documentElement.lang = next;
    }
  };

  const toggleLocale = () => updateLocale(locale === "fr" ? "en" : "fr");
  const t = (entry: LocalizedText) => entry[locale];

  return (
    <I18nContext.Provider value={{ locale, setLocale: updateLocale, toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
