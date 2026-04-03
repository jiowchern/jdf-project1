"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { useTranslation } from "@/contexts/TranslationContext";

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

export default function OrdersPage() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => {
        if (!res.ok) throw new Error(t("{TEXT_63}", "Please login to view orders"));
        return res.json();
      })
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [t]);

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("{TEXT_5}", "My Orders")}</h1>
        {loading && <p>{t("{TEXT_18}", "Loading...")}</p>}
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded">
            {error}.{" "}
            <Link href="/login" className="underline">
              {t("{TEXT_62}", "Login here")}
            </Link>
          </div>
        )}
        {!loading && !error && orders.length === 0 && (
          <p className="text-stone-500">{t("{TEXT_61}", "No orders yet.")}</p>
        )}
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="block bg-white rounded-xl shadow-sm border border-stone-200 p-6 hover:shadow-md hover:border-amber-200 transition-all"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-stone-500">
                    Order #{order.id.slice(-8)}
                  </p>
                  <p className="text-sm text-stone-500 mt-1">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-stone-600 mt-2">
                    {order.items.length} {t("{TEXT_64}", "item(s)")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">
                    ${order.totalAmount.toFixed(2)}
                  </p>
                  <span
                    className={`text-xs px-2 py-1 rounded ${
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
              </div>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
