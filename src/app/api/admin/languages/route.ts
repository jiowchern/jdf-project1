import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const languages = await prisma.language.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json(languages);
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
