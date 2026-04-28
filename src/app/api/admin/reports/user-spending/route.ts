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
  const page = parseInt(searchParams.get("page") || "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);

  if (!startDate || !endDate) {
    return NextResponse.json(
      { error: "startDate and endDate are required" },
      { status: 400 }
    );
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  // Get users with spending in the date range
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

  const total = usersWithSpending.length;
  const paged = usersWithSpending.slice((page - 1) * pageSize, page * pageSize);

  // Fetch user details for paged results
  const userIds = paged.map((u) => u.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
    select: { id: true, email: true, name: true },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  const data = paged.map((row) => {
    const user = userMap.get(row.userId);
    return {
      userId: row.userId,
      email: user?.email ?? "",
      name: user?.name ?? "",
      totalAmount: row._sum.totalAmount ?? 0,
      orderCount: row._count.id,
    };
  });

  return NextResponse.json({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}
