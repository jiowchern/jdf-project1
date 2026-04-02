import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, description, price, stock, imageUrl, status } =
    await request.json();

  if (!title || price === undefined) {
    return NextResponse.json(
      { error: "Title and price are required" },
      { status: 400 }
    );
  }

  const product = await prisma.product.create({
    data: {
      title,
      description: description || null,
      price: Number(price),
      stock: Number(stock) || 0,
      imageUrl: imageUrl || null,
      status: status || "draft",
    },
  });

  return NextResponse.json(product, { status: 201 });
}
