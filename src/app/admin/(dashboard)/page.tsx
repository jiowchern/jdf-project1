import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getLocaleFromCookies, getTranslations } from "@/lib/i18n";

export default async function AdminDashboardPage() {
  const session = await getSession();
  const locale = await getLocaleFromCookies();
  const t = await getTranslations(locale);

  const isSuperAdmin = session?.adminRole === "super_admin" || !session?.adminRole;
  const perms = session?.permissions as string[] | undefined ?? [];

  function hasPermission(perm: string) {
    if (isSuperAdmin) return true;
    return perms.includes(perm);
  }

  const allLinks = [
    { href: "/admin/products", label: t["{TEXT_4}"] ?? "Products", description: t["{TEXT_20}"] ?? "Manage your product catalog", permission: "manage_products" },
    { href: "/admin/orders", label: t["{TEXT_15}"] ?? "Orders", description: t["{TEXT_21}"] ?? "View and manage orders", permission: "manage_orders" },
    { href: "/admin/customers", label: t["{TEXT_70}"] ?? "Customers", description: t["{TEXT_71}"] ?? "Manage customer registrations", permission: "approve_customers" },
    { href: "/admin/languages", label: t["{TEXT_16}"] ?? "Languages", description: t["{TEXT_22}"] ?? "Manage supported languages", permission: "manage_languages" },
    { href: "/admin/translations", label: t["{TEXT_17}"] ?? "Translations", description: t["{TEXT_23}"] ?? "Edit translation keys and values", permission: "manage_translations" },
    { href: "/admin/admins", label: t["{TEXT_96}"] ?? "Admins", description: t["{TEXT_97}"] ?? "Manage administrator accounts", permission: "manage_admins" },
  ];

  const links = allLinks.filter((link) => hasPermission(link.permission));

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{t["{TEXT_14}"] ?? "Dashboard"}</h1>
      <p className="text-stone-600 mb-8">
        {t["{TEXT_19}"] ?? "Welcome back,"} {session?.email}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 hover:shadow-md hover:border-amber-200 transition-all"
          >
            <h2 className="text-lg font-semibold text-stone-800 mb-1">{link.label}</h2>
            <p className="text-sm text-stone-500">{link.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
