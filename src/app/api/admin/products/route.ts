import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";

export async function GET() {
  try {
    await requirePermission("manage_products");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  try {
    await requirePermission("manage_products");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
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
