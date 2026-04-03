"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useTranslation } from "@/contexts/TranslationContext";

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, setLocale, languages, t } = useTranslation();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const links = [
    { href: "/admin", label: t("{TEXT_14}", "Dashboard") },
    { href: "/admin/products", label: t("{TEXT_4}", "Products") },
    { href: "/admin/orders", label: t("{TEXT_15}", "Orders") },
    { href: "/admin/customers", label: t("{TEXT_70}", "Customers") },
    { href: "/admin/languages", label: t("{TEXT_16}", "Languages") },
    { href: "/admin/translations", label: t("{TEXT_17}", "Translations") },
  ];

  return (
    <aside className="w-64 bg-stone-800 text-stone-100 min-h-screen p-4 flex flex-col">
      <h2 className="text-xl font-bold mb-8 px-2 text-amber-100">{t("{TEXT_13}", "Admin Panel")}</h2>
      <nav className="flex-1 space-y-1">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`block px-3 py-2 rounded transition-colors ${
              pathname === link.href
                ? "bg-amber-700/30 text-amber-100 font-medium"
                : "text-stone-300 hover:bg-stone-700 hover:text-stone-100"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      {languages.length > 1 && (
        <div className="px-3 py-2 mb-2">
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
            className="w-full text-sm bg-stone-700 text-stone-200 border border-stone-600 rounded px-2 py-1"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <button
        onClick={handleLogout}
        className="text-stone-400 hover:text-stone-100 text-sm px-3 py-2 transition-colors"
      >
        {t("{TEXT_8}", "Logout")}
      </button>
    </aside>
  );
}
