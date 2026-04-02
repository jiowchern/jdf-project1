import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireCustomer } from "@/lib/auth";

export async function GET() {
  let session;
  try {
    session = await requireCustomer();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(request: Request) {
  let session;
  try {
    session = await requireCustomer();
  } catch {
    return NextResponse.json(
      { error: "Please login to place an order" },
      { status: 401 }
    );
  }

  const { items } = await request.json();

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { error: "Order must contain at least one item" },
      { status: 400 }
    );
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItems: {
        productId: string;
        productTitleSnapshot: string;
        unitPriceSnapshot: number;
        quantity: number;
        subtotal: number;
      }[] = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }

        if (product.status !== "published") {
          throw new Error(`Product is not available: ${product.title}`);
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for ${product.title}. Available: ${product.stock}`
          );
        }

        const subtotal = product.price * item.quantity;
        totalAmount += subtotal;

        orderItems.push({
          productId: product.id,
          productTitleSnapshot: product.title,
          unitPriceSnapshot: product.price,
          quantity: item.quantity,
          subtotal,
        });

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return tx.order.create({
        data: {
          userId: session.id,
          totalAmount,
          status: "pending",
          items: { create: orderItems },
        },
        include: { items: true },
      });
    });

    return NextResponse.json(order, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
