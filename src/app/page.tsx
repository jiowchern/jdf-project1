import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getLocaleFromCookies, getTranslations } from "@/lib/i18n";

export default async function HomePage() {
  const locale = await getLocaleFromCookies();
  const t = await getTranslations(locale);

  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-stone-800 mb-4">
            {t["{TEXT_1}"] ?? "Welcome to MVP Shop"}
          </h1>
          <p className="text-lg text-stone-600 mb-8">
            {t["{TEXT_2}"] ?? "Browse our products and place your order today."}
          </p>
          <Link
            href="/products"
            className="bg-amber-600 text-white px-6 py-3 rounded-lg text-lg hover:bg-amber-700 transition-colors"
          >
            {t["{TEXT_3}"] ?? "Browse Products"}
          </Link>
        </div>
      </main>
    </>
  );
}
