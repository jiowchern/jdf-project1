"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/contexts/TranslationContext";

type Product = {
  id: string;
  title: string;
  price: number;
  stock: number;
  status: string;
  createdAt: string;
};

export default function AdminProductsPage() {
  const { t } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  async function handleDelete(id: string) {
    if (!confirm(t("{TEXT_33}", "Are you sure you want to delete this product?"))) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setProducts(products.filter((p) => p.id !== id));
  }

  async function toggleStatus(product: Product) {
    const newStatus = product.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      setProducts(
        products.map((p) =>
          p.id === product.id ? { ...p, status: newStatus } : p
        )
      );
    }
  }

  if (loading) return <div>{t("{TEXT_18}", "Loading...")}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{t("{TEXT_4}", "Products")}</h1>
        <Link
          href="/admin/products/new"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          {t("{TEXT_24}", "Add Product")}
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_25}", "Title")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_26}", "Price")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_27}", "Stock")}
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_28}", "Status")}
              </th>
              <th className="text-right px-6 py-3 text-sm font-semibold text-stone-600">
                {t("{TEXT_29}", "Actions")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((product) => (
              <tr key={product.id}>
                <td className="px-6 py-4 text-sm text-stone-800">
                  {product.title}
                </td>
                <td className="px-6 py-4 text-sm text-stone-800">
                  ${product.price.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-sm text-stone-800">
                  {product.stock}
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleStatus(product)}
                    className={`text-xs px-2 py-1 rounded ${
                      product.status === "published"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {product.status === "published" ? t("{TEXT_45}", "Published") : t("{TEXT_44}", "Draft")}
                  </button>
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    {t("{TEXT_30}", "Edit")}
                  </Link>
                  <button
                    onClick={() => handleDelete(product.id)}
                    className="text-red-600 hover:underline text-sm"
                  >
                    {t("{TEXT_31}", "Delete")}
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-stone-400">
                  {t("{TEXT_32}", "No products yet.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
