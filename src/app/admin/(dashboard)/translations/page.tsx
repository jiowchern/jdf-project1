"use client";

import { useEffect, useState, useCallback } from "react";

type LangInfo = { id: string; code: string; name: string };

type TranslationKeyRow = {
  id: string;
  key: string;
  description: string | null;
  category: string | null;
  translations: Record<string, { id: string; value: string }>;
};

type NewKeyForm = {
  key: string;
  description: string;
  category: string;
  translations: Record<string, string>;
};

export default function AdminTranslationsPage() {
  const [keys, setKeys] = useState<TranslationKeyRow[]>([]);
  const [languages, setLanguages] = useState<LangInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dirty, setDirty] = useState<
    Map<string, Map<string, string>>
  >(new Map());
  const [saving, setSaving] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newKey, setNewKey] = useState<NewKeyForm>({
    key: "",
    description: "",
    category: "",
    translations: {},
  });
  const [error, setError] = useState("");
  const pageSize = 50;

  const fetchData = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });
    if (search) params.set("search", search);
    if (categoryFilter) params.set("category", categoryFilter);

    const res = await fetch(`/api/admin/translations?${params}`);
    const data = await res.json();
    setKeys(data.keys);
    setTotal(data.total);
    setLanguages(data.languages);
    setLoading(false);
  }, [page, search, categoryFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleCellChange(
    keyId: string,
    langId: string,
    value: string
  ) {
    setDirty((prev) => {
      const next = new Map(prev);
      if (!next.has(keyId)) {
        next.set(keyId, new Map());
      }
      next.get(keyId)!.set(langId, value);
      return next;
    });
  }

  function getCellValue(row: TranslationKeyRow, langCode: string, langId: string) {
    const dirtyVal = dirty.get(row.id)?.get(langId);
    if (dirtyVal !== undefined) return dirtyVal;
    return row.translations[langCode]?.value ?? "";
  }

  async function handleSave() {
    setSaving(true);
    setError("");

    const updates: { translationKeyId: string; languageId: string; value: string }[] = [];
    dirty.forEach((langMap, keyId) => {
      langMap.forEach((value, langId) => {
        updates.push({ translationKeyId: keyId, languageId: langId, value });
      });
    });

    if (updates.length === 0) {
      setSaving(false);
      return;
    }

    const res = await fetch("/api/admin/translations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });

    if (!res.ok) {
      setError("Failed to save changes");
    } else {
      setDirty(new Map());
      await fetchData();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this translation key?")) return;
    await fetch(`/api/admin/translations/${id}`, { method: "DELETE" });
    fetchData();
  }

  function suggestNextKey() {
    const numbers = keys
      .map((k) => {
        const match = k.key.match(/\{TEXT_(\d+)\}/);
        return match ? parseInt(match[1]) : 0;
      })
      .filter(Boolean);
    const max = numbers.length > 0 ? Math.max(...numbers) : 0;
    return `{TEXT_${max + 1}}`;
  }

  async function handleAddKey(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/admin/translations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newKey),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Failed to create key");
      return;
    }

    setNewKey({ key: "", description: "", category: "", translations: {} });
    setShowAddForm(false);
    fetchData();
  }

  const totalPages = Math.ceil(total / pageSize);
  const hasDirty = dirty.size > 0;

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Translations</h1>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setNewKey({
                key: suggestNextKey(),
                description: "",
                category: "",
                translations: {},
              });
              setShowAddForm(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Add Key
          </button>
          <button
            onClick={handleSave}
            disabled={!hasDirty || saving}
            className={`px-4 py-2 rounded text-white ${
              hasDirty
                ? "bg-green-600 hover:bg-green-700"
                : "bg-stone-400 cursor-not-allowed"
            }`}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded mb-4">{error}</div>
      )}

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search keys or descriptions..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="border border-stone-300 rounded px-3 py-2 text-sm w-64 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
        />
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="border border-stone-300 rounded px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          <option value="common">common</option>
          <option value="home">home</option>
          <option value="products">products</option>
          <option value="orders">orders</option>
          <option value="auth">auth</option>
          <option value="admin">admin</option>
        </select>
      </div>

      {/* Add Key Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-stone-800 mb-4">Add Translation Key</h2>
          <form onSubmit={handleAddKey} className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Key
                </label>
                <input
                  type="text"
                  value={newKey.key}
                  onChange={(e) =>
                    setNewKey({ ...newKey, key: e.target.value })
                  }
                  className="w-full border border-stone-300 rounded px-3 py-2 font-mono focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={newKey.description}
                  onChange={(e) =>
                    setNewKey({ ...newKey, description: e.target.value })
                  }
                  className="w-full border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={newKey.category}
                  onChange={(e) =>
                    setNewKey({ ...newKey, category: e.target.value })
                  }
                  className="w-full border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
                  placeholder="e.g. common, home"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {languages.map((lang) => (
                <div key={lang.id}>
                  <label className="block text-sm font-medium text-stone-600 mb-1">
                    {lang.name} ({lang.code})
                  </label>
                  <input
                    type="text"
                    value={newKey.translations[lang.code] ?? ""}
                    onChange={(e) =>
                      setNewKey({
                        ...newKey,
                        translations: {
                          ...newKey.translations,
                          [lang.code]: e.target.value,
                        },
                      })
                    }
                    className="w-full border border-stone-300 rounded px-3 py-2 focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-stone-200 text-stone-700 px-4 py-2 rounded hover:bg-stone-300"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Translation Grid */}
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-stone-50 border-b border-stone-200">
            <tr>
              <th className="text-left px-4 py-3 text-sm font-semibold text-stone-600 whitespace-nowrap">
                Key
              </th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-stone-600 whitespace-nowrap">
                Description
              </th>
              <th className="text-left px-4 py-3 text-sm font-semibold text-stone-600 whitespace-nowrap">
                Category
              </th>
              {languages.map((lang) => (
                <th
                  key={lang.id}
                  className="text-left px-4 py-3 text-sm font-semibold text-stone-600 whitespace-nowrap"
                >
                  {lang.name}
                </th>
              ))}
              <th className="text-right px-4 py-3 text-sm font-semibold text-stone-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {keys.map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 text-sm font-mono text-stone-800 whitespace-nowrap">
                  {row.key}
                </td>
                <td className="px-4 py-3 text-sm text-stone-600 max-w-[200px] truncate">
                  {row.description || "-"}
                </td>
                <td className="px-4 py-3 text-sm text-stone-600">
                  {row.category || "-"}
                </td>
                {languages.map((lang) => (
                  <td key={lang.id} className="px-4 py-3">
                    <textarea
                      value={getCellValue(row, lang.code, lang.id)}
                      onChange={(e) =>
                        handleCellChange(row.id, lang.id, e.target.value)
                      }
                      className={`w-full border rounded px-2 py-1 text-sm min-w-[180px] resize-y focus:ring-2 focus:ring-amber-300 focus:border-amber-400 outline-none ${
                        dirty.get(row.id)?.has(lang.id)
                          ? "border-amber-400 bg-amber-50"
                          : "border-stone-200"
                      }`}
                      rows={1}
                    />
                  </td>
                ))}
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleDelete(row.id)}
                    className="text-red-600 hover:underline text-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {keys.length === 0 && (
              <tr>
                <td
                  colSpan={4 + languages.length}
                  className="px-6 py-8 text-center text-stone-400"
                >
                  No translation keys found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <span className="text-sm text-stone-600">
            Page {page} of {totalPages} ({total} keys)
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
