"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/contexts/TranslationContext";

export default function OrderButton({
  productId,
  inStock,
}: {
  productId: string;
  inStock: boolean;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleOrder() {
    setError("");
    setLoading(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ productId, quantity }],
      }),
    });

    if (res.ok) {
      const order = await res.json();
      router.push(`/orders/${order.id}`);
    } else {
      const data = await res.json();
      setError(data.error || "Failed to place order");
    }
    setLoading(false);
  }

  return (
    <div>
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded text-sm mb-4">
          {error}
        </div>
      )}
      <div className="flex items-center gap-4 mb-4">
        <label className="text-sm font-medium text-stone-700">{t("{TEXT_66}", "Quantity:")}</label>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          className="w-20 border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
        />
      </div>
      <button
        onClick={handleOrder}
        disabled={!inStock || loading}
        className="w-full bg-amber-600 text-white py-3 rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading
          ? t("{TEXT_68}", "Placing order...")
          : inStock
          ? t("{TEXT_67}", "Buy Now")
          : t("{TEXT_69}", "Out of Stock")}
      </button>
    </div>
  );
}
