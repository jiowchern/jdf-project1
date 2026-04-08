import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("manage_languages");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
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
  try {
    await requirePermission("manage_languages");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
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
