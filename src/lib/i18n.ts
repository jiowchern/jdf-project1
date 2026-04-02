import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export async function getLocaleFromCookies(): Promise<string> {
  const cookieStore = await cookies();
  return cookieStore.get("locale")?.value ?? "en";
}

export const getTranslations = cache(
  async (locale: string): Promise<Record<string, string>> => {
    const language = await prisma.language.findUnique({
      where: { code: locale, isActive: true },
    });

    if (!language) {
      // Fallback to default language
      const defaultLang = await prisma.language.findFirst({
        where: { isDefault: true, isActive: true },
      });
      if (!defaultLang) return {};
      return loadTranslations(defaultLang.id);
    }

    return loadTranslations(language.id);
  }
);

async function loadTranslations(
  languageId: string
): Promise<Record<string, string>> {
  const translations = await prisma.translation.findMany({
    where: { languageId },
    include: { translationKey: true },
  });

  const map: Record<string, string> = {};
  for (const t of translations) {
    map[t.translationKey.key] = t.value;
  }
  return map;
}

export async function getActiveLanguages() {
  return prisma.language.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    select: { code: true, name: true, isDefault: true },
  });
}
