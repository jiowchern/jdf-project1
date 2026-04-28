"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/contexts/TranslationContext";

const ALL_PERMISSIONS = [
  { key: "manage_products", label: "Products" },
  { key: "manage_orders", label: "Orders" },
  { key: "approve_customers", label: "Customers" },
  { key: "manage_languages", label: "Languages" },
  { key: "manage_translations", label: "Translations" },
  { key: "manage_admins", label: "Admins" },
  { key: "view_reports", label: "Reports" },
];

type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  permissions: string[];
  isActive: boolean;
};

export default function EditAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useTranslation();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/admins/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setAdmin(data);
        setName(data.name || "");
        setPermissions(data.permissions || []);
        setIsActive(data.isActive);
        setLoading(false);
      });
  }, [id]);

  function togglePermission(perm: string) {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  }

  function toggleAll() {
    if (permissions.length === ALL_PERMISSIONS.length) {
      setPermissions([]);
    } else {
      setPermissions(ALL_PERMISSIONS.map((p) => p.key));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const body: Record<string, unknown> = { name, permissions, isActive };
      if (password) body.password = password;

      const res = await fetch(`/api/admin/admins/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update admin");
        return;
      }

      router.push("/admin/admins");
    } catch {
      setError("Network error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div>{t("{TEXT_18}", "Loading...")}</div>;
  if (!admin) return <div>Admin not found</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">
        {t("{TEXT_30}", "Edit")} - {admin.email}
      </h1>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              {t("{TEXT_52}", "Email")}
            </label>
            <input
              type="email"
              value={admin.email}
              disabled
              className="w-full px-3 py-2 border border-stone-200 rounded-lg text-stone-500 bg-stone-50"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              {t("{TEXT_58}", "Name")}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              {t("{TEXT_110}", "New Password")}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              placeholder={t("{TEXT_111}", "Leave blank to keep current")}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isActive"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
            />
            <label htmlFor="isActive" className="text-sm text-stone-700">
              {t("{TEXT_101}", "Active")}
            </label>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-stone-800">
              {t("{TEXT_100}", "Permissions")}
            </h2>
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs text-amber-600 hover:text-amber-700"
            >
              {permissions.length === ALL_PERMISSIONS.length
                ? t("{TEXT_107}", "Deselect All")
                : t("{TEXT_108}", "Select All")}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {ALL_PERMISSIONS.map((perm) => (
              <label
                key={perm.key}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={permissions.includes(perm.key)}
                  onChange={() => togglePermission(perm.key)}
                  className="rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                />
                <span className="text-sm text-stone-700">{perm.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50"
          >
            {saving
              ? t("{TEXT_47}", "Saving...")
              : t("{TEXT_46}", "Save Changes")}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/admins")}
            className="px-6 py-2 border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-50 transition-colors"
          >
            {t("{TEXT_50}", "Cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
