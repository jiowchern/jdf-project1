"use client";

import { useEffect, useState, use } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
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

type UserInfo = {
  id: string;
  email: string;
  name: string | null;
};

type DetailResult = {
  user: UserInfo;
  orders: Order[];
};

export default function UserSpendingDetailPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const startDate = searchParams.get("startDate") || "";
  const endDate = searchParams.get("endDate") || "";
  const [data, setData] = useState<DetailResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!startDate || !endDate) return;
    fetch(
      `/api/admin/reports/user-spending/${userId}?startDate=${startDate}&endDate=${endDate}`
    )
      .then((res) => res.json())
      .then((result) => {
        setData(result);
        setLoading(false);
      });
  }, [userId, startDate, endDate]);

  if (loading) return <div>{t("{TEXT_18}", "Loading...")}</div>;
  if (!data) return <div>Not found</div>;

  const grandTotal = data.orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div>
      <div className="mb-6">
        <Link
          href={`/admin/reports/user-spending?startDate=${startDate}&endDate=${endDate}`}
          className="text-sm text-amber-600 hover:text-amber-700"
        >
          &larr; {t("{TEXT_134}", "Back to Report")}
        </Link>
      </div>

      <h1 className="text-2xl font-bold mb-2">
        {t("{TEXT_135}", "Spending Details")}
      </h1>
      <div className="text-stone-600 mb-6">
        <p>
          {data.user.email}
          {data.user.name ? ` (${data.user.name})` : ""}
        </p>
        <p className="text-sm">
          {startDate} ~ {endDate}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4 mb-6">
        <div className="flex gap-8">
          <div>
            <span className="text-sm text-stone-500">
              {t("{TEXT_128}", "Order Count")}
            </span>
            <p className="text-xl font-bold text-stone-800">
              {data.orders.length}
            </p>
          </div>
          <div>
            <span className="text-sm text-stone-500">
              {t("{TEXT_129}", "Total Spending")}
            </span>
            <p className="text-xl font-bold text-stone-800">
              ${grandTotal.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {data.orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-xl shadow-sm border border-stone-200 p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-sm font-mono text-stone-500">
                  #{order.id.slice(-8)}
                </span>
                <span className="text-sm text-stone-400 ml-4">
                  {new Date(order.createdAt).toLocaleDateString()}
                </span>
              </div>
              <span
                className={`text-xs px-2 py-1 rounded ${
                  order.status === "confirmed"
                    ? "bg-green-100 text-green-800"
                    : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {order.status}
              </span>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="text-left py-2 text-stone-500 font-medium">
                    {t("{TEXT_4}", "Products")}
                  </th>
                  <th className="text-right py-2 text-stone-500 font-medium">
                    {t("{TEXT_136}", "Unit Price")}
                  </th>
                  <th className="text-right py-2 text-stone-500 font-medium">
                    {t("{TEXT_137}", "Qty")}
                  </th>
                  <th className="text-right py-2 text-stone-500 font-medium">
                    {t("{TEXT_138}", "Subtotal")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.id} className="border-b border-stone-50">
                    <td className="py-2 text-stone-800">
                      {item.productTitleSnapshot}
                    </td>
                    <td className="py-2 text-right text-stone-600">
                      ${item.unitPriceSnapshot.toFixed(2)}
                    </td>
                    <td className="py-2 text-right text-stone-600">
                      {item.quantity}
                    </td>
                    <td className="py-2 text-right text-stone-800 font-medium">
                      ${item.subtotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td
                    colSpan={3}
                    className="py-2 text-right font-medium text-stone-600"
                  >
                    {t("{TEXT_37}", "Total")}:
                  </td>
                  <td className="py-2 text-right font-bold text-stone-800">
                    ${order.totalAmount.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}
