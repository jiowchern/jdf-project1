import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    await requirePermission("view_reports");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const searchParams = request.nextUrl.searchParams;
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  if (!startDate || !endDate) {
    return NextResponse.json(
      { error: "startDate and endDate are required" },
      { status: 400 }
    );
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const usersWithSpending = await prisma.order.groupBy({
    by: ["userId"],
    where: {
      createdAt: { gte: start, lte: end },
      status: { not: "cancelled" },
    },
    _sum: { totalAmount: true },
    _count: { id: true },
    orderBy: { _sum: { totalAmount: "desc" } },
  });

  const userIds = usersWithSpending.map((u) => u.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, email: true, name: true },
  });
  const userMap = new Map(users.map((u) => [u.id, u]));

  const BOM = "\uFEFF";
  const header = "Email,Name,Order Count,Total Amount";
  const rows = usersWithSpending.map((row) => {
    const user = userMap.get(row.userId);
    const email = (user?.email ?? "").replace(/"/g, '""');
    const name = (user?.name ?? "").replace(/"/g, '""');
    return `"${email}","${name}",${row._count.id},${(row._sum.totalAmount ?? 0).toFixed(2)}`;
  });

  const csv = BOM + [header, ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="user-spending-${startDate}-to-${endDate}.csv"`,
    },
  });
}
