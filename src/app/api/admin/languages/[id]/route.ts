import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { code, name, isDefault, isActive, sortOrder } = body;

  const language = await prisma.$transaction(async (tx) => {
    if (isDefault) {
      await tx.language.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }

    return tx.language.update({
      where: { id },
      data: {
        ...(code !== undefined && { code }),
        ...(name !== undefined && { name }),
        ...(isDefault !== undefined && { isDefault }),
        ...(isActive !== undefined && { isActive }),
        ...(sortOrder !== undefined && { sortOrder }),
      },
    });
  });

  return NextResponse.json(language);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const language = await prisma.language.findUnique({ where: { id } });
  if (!language) {
    return NextResponse.json({ error: "Language not found" }, { status: 404 });
  }

  if (language.isDefault) {
    return NextResponse.json(
      { error: "Cannot delete the default language" },
      { status: 400 }
    );
  }

  await prisma.language.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
