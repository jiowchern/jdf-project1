import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requirePermission("approve_customers");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const { id } = await params;
  const { status } = await request.json();

  if (!["approved", "rejected"].includes(status)) {
    return NextResponse.json(
      { error: "Invalid status. Must be 'approved' or 'rejected'." },
      { status: 400 }
    );
  }

  const user = await prisma.user.update({
    where: { id },
    data: { status },
    select: {
      id: true,
      email: true,
      name: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json(user);
}
