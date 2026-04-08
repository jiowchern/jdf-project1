import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function GET() {
  try {
    await requirePermission("manage_orders");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const orders = await prisma.order.findMany({
    include: { items: true, user: { select: { email: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}
