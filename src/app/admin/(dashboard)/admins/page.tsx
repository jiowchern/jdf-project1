"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/contexts/TranslationContext";

type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
};

const PERMISSION_LABELS: Record<string, string> = {
  manage_products: "Products",
  manage_orders: "Orders",
  approve_customers: "Customers",
  manage_languages: "Languages",
  manage_translations: "Translations",
  manage_admins: "Admins",
};

export default function AdminsListPage() {
  const { t } = useTranslation();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/admins")
      .then((res) => res.json())
      .then((data) => {
        setAdmins(data);
        setLoading(false);
      });
  }, []);

  async function handleToggleActive(id: string, currentActive: boolean) {
    const res = await fetch(`/api/admin/admins/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !currentActive }),
    });
    if (res.ok) {
      setAdmins((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isActive: !currentActive } : a))
      );
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t("{TEXT_96}", "Admins")}</h1>
          <p className="text-stone-600">{t("{TEXT_97}", "Manage administrator accounts")}</p>
        </div>
        <Link
          href="/admin/admins/new"
          className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors"
        >
          {t("{TEXT_98}", "Add Admin")}
        </Link>
      </div>

      {loading ? (
        <div>{t("{TEXT_18}", "Loading...")}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_58}", "Name")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_52}", "Email")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_99}", "Role")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_100}", "Permissions")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_28}", "Status")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_29}", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {admins.map((admin) => (
                <tr key={admin.id}>
                  <td className="px-6 py-4 text-sm text-stone-800">
                    {admin.name || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-stone-800">
                    {admin.email}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        admin.role === "super_admin"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {admin.role === "super_admin" ? "Super Admin" : "Admin"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {admin.role === "super_admin" ? (
                        <span className="text-xs px-2 py-0.5 rounded bg-purple-50 text-purple-600">
                          All
                        </span>
                      ) : (
                        (admin.permissions as string[]).map((p) => (
                          <span
                            key={p}
                            className="text-xs px-2 py-0.5 rounded bg-stone-100 text-stone-600"
                          >
                            {PERMISSION_LABELS[p] || p}
                          </span>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        admin.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {admin.isActive
                        ? t("{TEXT_101}", "Active")
                        : t("{TEXT_102}", "Disabled")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {admin.role !== "super_admin" && (
                      <div className="flex gap-2">
                        <Link
                          href={`/admin/admins/${admin.id}/edit`}
                          className="text-xs px-3 py-1 bg-amber-100 text-amber-700 rounded hover:bg-amber-200"
                        >
                          {t("{TEXT_30}", "Edit")}
                        </Link>
                        <button
                          onClick={() =>
                            handleToggleActive(admin.id, admin.isActive)
                          }
                          className={`text-xs px-3 py-1 rounded ${
                            admin.isActive
                              ? "bg-red-100 text-red-700 hover:bg-red-200"
                              : "bg-green-100 text-green-700 hover:bg-green-200"
                          }`}
                        >
                          {admin.isActive
                            ? t("{TEXT_103}", "Disable")
                            : t("{TEXT_104}", "Enable")}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {admins.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-8 text-center text-stone-400"
                  >
                    {t("{TEXT_105}", "No admins found.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
