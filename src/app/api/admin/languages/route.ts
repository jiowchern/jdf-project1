import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function GET() {
  try {
    await requirePermission("manage_languages");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const languages = await prisma.language.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json(languages);
}

export async function POST(request: NextRequest) {
  try {
    await requirePermission("manage_languages");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const body = await request.json();
  const { code, name, isDefault, isActive, sortOrder } = body;

  if (!code || !name) {
    return NextResponse.json(
      { error: "code and name are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.language.findUnique({ where: { code } });
  if (existing) {
    return NextResponse.json(
      { error: "Language code already exists" },
      { status: 400 }
    );
  }

  const language = await prisma.$transaction(async (tx) => {
    if (isDefault) {
      await tx.language.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.language.create({
      data: {
        code,
        name,
        isDefault: isDefault ?? false,
        isActive: isActive ?? true,
        sortOrder: sortOrder ?? 0,
      },
    });
  });

  return NextResponse.json(language, { status: 201 });
}
