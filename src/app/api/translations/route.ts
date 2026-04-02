import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale");
  if (!locale) {
    return NextResponse.json(
      { error: "locale parameter is required" },
      { status: 400 }
    );
  }

  const language = await prisma.language.findUnique({
    where: { code: locale, isActive: true },
  });

  if (!language) {
    return NextResponse.json({ translations: {} });
  }

  const rows = await prisma.translation.findMany({
    where: { languageId: language.id },
    include: { translationKey: true },
  });

  const translations: Record<string, string> = {};
  for (const row of rows) {
    translations[row.translationKey.key] = row.value;
  }

  return NextResponse.json(
    { translations },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
