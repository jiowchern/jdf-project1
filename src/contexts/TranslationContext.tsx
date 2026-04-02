"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";

type LanguageInfo = { code: string; name: string; isDefault: boolean };

type TranslationContextValue = {
  locale: string;
  t: (key: string, fallback?: string) => string;
  setLocale: (code: string) => void;
  languages: LanguageInfo[];
};

const TranslationContext = createContext<TranslationContextValue | null>(null);

export function TranslationProvider({
  initialLocale,
  initialTranslations,
  languages,
  children,
}: {
  initialLocale: string;
  initialTranslations: Record<string, string>;
  languages: LanguageInfo[];
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState(initialLocale);
  const [translations, setTranslations] = useState(initialTranslations);

  const t = useCallback(
    (key: string, fallback?: string) => {
      return translations[key] ?? fallback ?? key;
    },
    [translations]
  );

  const setLocale = useCallback(
    (code: string) => {
      document.cookie = `locale=${code}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
      window.location.reload();
    },
    []
  );

  return (
    <TranslationContext value={{ locale, t, setLocale, languages }}>
      {children}
    </TranslationContext>
  );
}

export function useTranslation() {
  const ctx = useContext(TranslationContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within TranslationProvider");
  }
  return ctx;
}
