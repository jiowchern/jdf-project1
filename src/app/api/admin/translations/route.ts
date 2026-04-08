import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await requirePermission("manage_translations");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const searchParams = request.nextUrl.searchParams;
  const page = parseInt(searchParams.get("page") ?? "1");
  const pageSize = parseInt(searchParams.get("pageSize") ?? "50");
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";

  const where: Record<string, unknown> = {};
  if (search) {
    where.OR = [
      { key: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }
  if (category) {
    where.category = category;
  }

  const [keys, total, languages] = await Promise.all([
    prisma.translationKey.findMany({
      where,
      include: {
        translations: {
          include: { language: true },
        },
      },
      orderBy: { createdAt: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.translationKey.count({ where }),
    prisma.language.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const formattedKeys = keys.map((k) => {
    const translationsByLang: Record<
      string,
      { id: string; value: string }
    > = {};
    for (const t of k.translations) {
      translationsByLang[t.language.code] = { id: t.id, value: t.value };
    }
    return {
      id: k.id,
      key: k.key,
      description: k.description,
      category: k.category,
      translations: translationsByLang,
    };
  });

  return NextResponse.json({
    keys: formattedKeys,
    total,
    languages: languages.map((l) => ({ id: l.id, code: l.code, name: l.name })),
  });
}

export async function POST(request: NextRequest) {
  try {
    await requirePermission("manage_translations");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const body = await request.json();
  const { key, description, category, translations } = body;

  if (!key) {
    return NextResponse.json({ error: "key is required" }, { status: 400 });
  }

  const existing = await prisma.translationKey.findUnique({ where: { key } });
  if (existing) {
    return NextResponse.json(
      { error: "Translation key already exists" },
      { status: 400 }
    );
  }

  const result = await prisma.$transaction(async (tx) => {
    const tk = await tx.translationKey.create({
      data: { key, description, category },
    });

    if (translations && typeof translations === "object") {
      for (const [langCode, value] of Object.entries(translations)) {
        const lang = await tx.language.findUnique({
          where: { code: langCode },
        });
        if (lang && typeof value === "string") {
          await tx.translation.create({
            data: {
              languageId: lang.id,
              translationKeyId: tk.id,
              value,
            },
          });
        }
      }
    }

    return tk;
  });

  return NextResponse.json(result, { status: 201 });
}

export async function PUT(request: NextRequest) {
  try {
    await requirePermission("manage_translations");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const body = await request.json();
  const { updates } = body;

  if (!Array.isArray(updates)) {
    return NextResponse.json(
      { error: "updates array is required" },
      { status: 400 }
    );
  }

  await prisma.$transaction(
    updates.map(
      (u: {
        translationKeyId: string;
        languageId: string;
        value: string;
      }) =>
        prisma.translation.upsert({
          where: {
            languageId_translationKeyId: {
              languageId: u.languageId,
              translationKeyId: u.translationKeyId,
            },
          },
          update: { value: u.value },
          create: {
            languageId: u.languageId,
            translationKeyId: u.translationKeyId,
            value: u.value,
          },
        })
    )
  );

  return NextResponse.json({ success: true });
}
