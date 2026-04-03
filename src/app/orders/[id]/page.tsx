"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

type OrderItem = {
  id: string;
  productTitleSnapshot: string;
  unitPriceSnapshot: number;
  quantity: number;
  subtotal: number;
};

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

export default function OrderDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setOrder(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 py-8">Loading...</main>
      </>
    );
  }

  if (!order || !order.items) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 py-8">Order not found.</main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-4">
          <Link
            href="/orders"
            className="text-amber-700 hover:underline text-sm"
          >
            &larr; Back to orders
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-stone-800">
                Order #{order.id.slice(-8)}
              </h1>
              <p className="text-sm text-stone-500 mt-1">
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <span
              className={`text-sm px-3 py-1 rounded ${
                order.status === "confirmed"
                  ? "bg-green-100 text-green-800"
                  : order.status === "cancelled"
                  ? "bg-red-100 text-red-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {order.status}
            </span>
          </div>

          <table className="w-full mb-6">
            <thead>
              <tr className="border-b border-stone-200">
                <th className="text-left py-2 text-sm font-semibold text-stone-600">
                  Product
                </th>
                <th className="text-right py-2 text-sm font-semibold text-stone-600">
                  Price
                </th>
                <th className="text-right py-2 text-sm font-semibold text-stone-600">Qty</th>
                <th className="text-right py-2 text-sm font-semibold text-stone-600">
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-b border-stone-100">
                  <td className="py-3">{item.productTitleSnapshot}</td>
                  <td className="py-3 text-right">
                    ${item.unitPriceSnapshot.toFixed(2)}
                  </td>
                  <td className="py-3 text-right">{item.quantity}</td>
                  <td className="py-3 text-right">
                    ${item.subtotal.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-right">
            <p className="text-xl font-bold">
              Total: ${order.totalAmount.toFixed(2)}
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
