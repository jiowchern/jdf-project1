import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("manage_translations");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const { id } = await params;
  const body = await request.json();
  const { description, category } = body;

  const key = await prisma.translationKey.update({
    where: { id },
    data: {
      ...(description !== undefined && { description }),
      ...(category !== undefined && { category }),
    },
  });

  return NextResponse.json(key);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("manage_translations");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const { id } = await params;

  await prisma.translationKey.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
