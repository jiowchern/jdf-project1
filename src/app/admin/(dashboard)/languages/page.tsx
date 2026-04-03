"use client";

import { useEffect, useState } from "react";

type Language = {
  id: string;
  code: string;
  name: string;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
};

export default function AdminLanguagesPage() {
  const [languages, setLanguages] = useState<Language[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    code: "",
    name: "",
    sortOrder: 0,
    isActive: true,
  });
  const [error, setError] = useState("");

  async function fetchLanguages() {
    const res = await fetch("/api/admin/languages");
    const data = await res.json();
    setLanguages(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchLanguages();
  }, []);

  function resetForm() {
    setForm({ code: "", name: "", sortOrder: 0, isActive: true });
    setShowForm(false);
    setEditingId(null);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const url = editingId
      ? `/api/admin/languages/${editingId}`
      : "/api/admin/languages";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to save");
      return;
    }

    resetForm();
    fetchLanguages();
  }

  function startEdit(lang: Language) {
    setForm({
      code: lang.code,
      name: lang.name,
      sortOrder: lang.sortOrder,
      isActive: lang.isActive,
    });
    setEditingId(lang.id);
    setShowForm(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this language?")) return;
    const res = await fetch(`/api/admin/languages/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Failed to delete");
      return;
    }
    fetchLanguages();
  }

  async function toggleActive(lang: Language) {
    await fetch(`/api/admin/languages/${lang.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !lang.isActive }),
    });
    fetchLanguages();
  }

  async function setAsDefault(lang: Language) {
    await fetch(`/api/admin/languages/${lang.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    fetchLanguages();
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Languages</h1>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Language
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-stone-800 mb-4">
            {editingId ? "Edit Language" : "Add Language"}
          </h2>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                Code
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. ja, ko, fr"
                className="w-full border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
                required
                disabled={!!editingId}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. 日本語"
                className="w-full border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: parseInt(e.target.value) || 0 })
                }
                className="w-full border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
              />
            </div>
            <div className="flex items-end gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                />
                <span className="text-sm text-stone-600">Active</span>
              </label>
            </div>
            <div className="col-span-2 flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                {editingId ? "Update" : "Create"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-stone-200 text-stone-700 px-4 py-2 rounded hover:bg-stone-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                Code
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                Name
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                Default
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                Active
              </th>
              <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                Sort Order
              </th>
              <th className="text-right px-6 py-3 text-sm font-semibold text-stone-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {languages.map((lang) => (
              <tr key={lang.id}>
                <td className="px-6 py-4 text-sm text-stone-800 font-mono">
                  {lang.code}
                </td>
                <td className="px-6 py-4 text-sm text-stone-800">{lang.name}</td>
                <td className="px-6 py-4">
                  {lang.isDefault ? (
                    <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800">
                      Default
                    </span>
                  ) : (
                    <button
                      onClick={() => setAsDefault(lang)}
                      className="text-xs text-stone-500 hover:text-amber-600"
                    >
                      Set default
                    </button>
                  )}
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleActive(lang)}
                    className={`text-xs px-2 py-1 rounded ${
                      lang.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {lang.isActive ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="px-6 py-4 text-sm text-stone-800">
                  {lang.sortOrder}
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button
                    onClick={() => startEdit(lang)}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    Edit
                  </button>
                  {!lang.isDefault && (
                    <button
                      onClick={() => handleDelete(lang.id)}
                      className="text-red-600 hover:underline text-sm"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {languages.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-8 text-center text-stone-400"
                >
                  No languages configured.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
