"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useTranslation } from "@/contexts/TranslationContext";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useTranslation();
  const id = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    stock: "0",
    imageUrl: "",
    status: "draft",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetch(`/api/admin/products/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setForm({
          title: data.title || "",
          description: data.description || "",
          price: String(data.price),
          stock: String(data.stock),
          imageUrl: data.imageUrl || "",
          status: data.status || "draft",
        });
        if (data.imageUrl) {
          setImagePreview(data.imageUrl);
        }
        setFetching(false);
      });
  }, [id]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleRemoveImage() {
    setImageFile(null);
    setImagePreview("");
    setForm({ ...form, imageUrl: "" });
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    let imageUrl = form.imageUrl;

    if (imageFile) {
      const formData = new FormData();
      formData.append("file", imageFile);
      const uploadRes = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      if (!uploadRes.ok) {
        const data = await uploadRes.json();
        setError(data.error || "Failed to upload image");
        setLoading(false);
        return;
      }
      const uploadData = await uploadRes.json();
      imageUrl = uploadData.url;
    }

    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, imageUrl }),
    });

    if (res.ok) {
      router.push("/admin/products");
    } else {
      const data = await res.json();
      setError(data.error || "Failed to update product");
    }
    setLoading(false);
  }

  if (fetching) return <div>{t("{TEXT_18}", "Loading...")}</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">{t("{TEXT_41}", "Edit Product")}</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-4">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded text-sm">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t("{TEXT_25}", "Title")} *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t("{TEXT_42}", "Description")}</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("{TEXT_26}", "Price")} *</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t("{TEXT_27}", "Stock")}</label>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t("{TEXT_43}", "Product Image")}</label>
          {imagePreview ? (
            <div className="mb-2">
              <img src={imagePreview} alt="Preview" className="w-40 h-40 object-cover rounded border border-gray-200" />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="mt-1 text-sm text-red-600 hover:text-red-800"
              >
                {t("{TEXT_REMOVE_IMAGE}", "Remove image")}
              </button>
            </div>
          ) : null}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm file:mr-3 file:py-1 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 file:cursor-pointer"
          />
          <p className="text-xs text-gray-500 mt-1">{t("{TEXT_IMAGE_HINT}", "JPEG, PNG, WebP, GIF. Max 5MB.")}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t("{TEXT_28}", "Status")}</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="draft">{t("{TEXT_44}", "Draft")}</option>
            <option value="published">{t("{TEXT_45}", "Published")}</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? t("{TEXT_47}", "Saving...") : t("{TEXT_46}", "Save Changes")}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-50"
          >
            {t("{TEXT_50}", "Cancel")}
          </button>
        </div>
      </form>
    </div>
  );
}
