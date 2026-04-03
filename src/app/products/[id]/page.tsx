import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import { prisma } from "@/lib/prisma";
import { getLocaleFromCookies, getTranslations } from "@/lib/i18n";
import OrderButton from "./OrderButton";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  const locale = await getLocaleFromCookies();
  const t = await getTranslations(locale);

  if (!product || product.status !== "published") {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/2">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="w-full h-96 object-cover"
                />
              ) : (
                <div className="w-full h-96 bg-stone-100 flex items-center justify-center text-stone-400">
                  {t["{TEXT_11}"] ?? "No Image"}
                </div>
              )}
            </div>
            <div className="p-8 md:w-1/2">
              <h1 className="text-3xl font-bold text-stone-800 mb-4">
                {product.title}
              </h1>
              {product.description && (
                <p className="text-stone-600 mb-6">{product.description}</p>
              )}
              <p className="text-3xl font-bold text-amber-700 mb-4">
                ${product.price.toFixed(2)}
              </p>
              <p className="text-sm text-stone-500 mb-6">
                {product.stock > 0
                  ? `${product.stock} ${t["{TEXT_65}"] ?? "in stock"}`
                  : t["{TEXT_12}"] ?? "Out of stock"}
              </p>
              <OrderButton
                productId={product.id}
                inStock={product.stock > 0}
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
