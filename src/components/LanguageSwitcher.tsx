"use client";

import { useTranslation } from "@/contexts/TranslationContext";

export default function LanguageSwitcher() {
  const { locale, setLocale, languages } = useTranslation();

  if (languages.length <= 1) return null;

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value)}
      className="text-sm border border-stone-300 rounded px-2 py-1 bg-white text-stone-700"
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.name}
        </option>
      ))}
    </select>
  );
}
