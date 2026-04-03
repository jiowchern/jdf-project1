"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/contexts/TranslationContext";

type OrderItem = {
  id: string;
  productTitleSnapshot: string;
  quantity: number;
  subtotal: number;
};

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  user: { email: string; name: string | null };
  items: OrderItem[];
};

export default function AdminOrdersPage() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((res) => res.json())
      .then((data) => {
        setOrders(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>{t("{TEXT_18}", "Loading...")}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t("{TEXT_15}", "Orders")}</h1>
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_34}", "Order ID")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_35}", "Customer")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_36}", "Items")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_37}", "Total")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_28}", "Status")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_38}", "Date")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="px-6 py-4 text-sm font-mono text-stone-800">
                  #{order.id.slice(-8)}
                </td>
                <td className="px-6 py-4 text-sm text-stone-800">
                  {order.user.email}
                </td>
                <td className="px-6 py-4 text-sm text-stone-600">
                  {order.items.map((i) => `${i.productTitleSnapshot} x${i.quantity}`).join(", ")}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-stone-800">
                  ${order.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4">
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
                </td>
                <td className="px-6 py-4 text-sm text-stone-500">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-stone-400">
                  {t("{TEXT_39}", "No orders yet.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
