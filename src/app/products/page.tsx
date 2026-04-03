import Link from "next/link";
import Navbar from "@/components/Navbar";
import { prisma } from "@/lib/prisma";
import { getLocaleFromCookies, getTranslations } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const locale = await getLocaleFromCookies();
  const t = await getTranslations(locale);

  const products = await prisma.product.findMany({
    where: { status: "published" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t["{TEXT_4}"] ?? "Products"}</h1>
        {products.length === 0 ? (
          <p className="text-stone-500">{t["{TEXT_10}"] ?? "No products available."}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.id}`}
                className="bg-white rounded-xl shadow-sm border border-stone-200 hover:shadow-md hover:border-amber-200 transition-all overflow-hidden"
              >
                {product.imageUrl && (
                  <div className="aspect-square bg-stone-100">
                    <img
                      src={product.imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {!product.imageUrl && (
                  <div className="aspect-square bg-stone-100 flex items-center justify-center text-stone-400">
                    {t["{TEXT_11}"] ?? "No Image"}
                  </div>
                )}
                <div className="p-4">
                  <h2 className="font-semibold text-stone-800 mb-1">
                    {product.title}
                  </h2>
                  <p className="text-amber-700 font-bold">
                    ${product.price.toFixed(2)}
                  </p>
                  {product.stock <= 0 && (
                    <p className="text-red-500 text-sm mt-1">{t["{TEXT_12}"] ?? "Out of stock"}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
