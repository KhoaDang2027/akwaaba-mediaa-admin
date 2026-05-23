"use client";

import { useState } from "react";
import { adminApi } from "@app/api/client";
import toast from "react-hot-toast";
import axios from "axios";

interface Category {
  id?: string;
  name: string;
  slug: string;
}

interface Props {
  category?: Category | null;
  brand: "moyo" | "ngoma";
  onSuccess: () => void;
  onCancel: () => void;
}

export default function CategoryForm({ category, brand, onSuccess, onCancel }: Props) {
  const [form, setForm] = useState<Category>({
    name: category?.name || "",
    slug: category?.slug || "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (category?.id) {
        await adminApi.patch(`/cms/${brand}/categories/${category.id}`, form);
        toast.success("Category updated");
      } else {
        await adminApi.post(`/cms/${brand}/categories`, form);
        toast.success("Category created");
      }
      onSuccess();
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Failed to save category";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const generateSlug = () => {
    setForm((prev) => ({
      ...prev,
      slug: prev.name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, ""),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border bg-slate-50 p-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Slug</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="flex-1 rounded-md border border-slate-300 px-3 py-2"
              required
            />
            <button
              type="button"
              onClick={generateSlug}
              className="rounded-md bg-slate-200 px-3 py-2 text-sm hover:bg-slate-300"
            >
              Generate
            </button>
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md bg-slate-200 px-4 py-2 text-slate-800 hover:bg-slate-300"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
