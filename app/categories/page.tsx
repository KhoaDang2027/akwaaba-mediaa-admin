"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import { Plus, Edit, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import CategoryForm from "./CategoryForm";
import axios from "axios";

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function CategoriesPage() {
  const [brand, setBrand] = useState<"moyo" | "ngoma">("moyo");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);

  const fetchCategories = useCallback(() => {
    setLoading(true);
    adminApi
      .get(`/cms/${brand}/categories`)
      .then((res) => setCategories(res.data))
      .catch((err: unknown) => {
        const message = axios.isAxiosError(err) ? err.message : "Failed to load categories";
        toast.error(message);
      })
      .finally(() => setLoading(false));
  }, [brand]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await adminApi.delete(`/cms/${brand}/categories/${id}`);
      toast.success("Category deleted");
      fetchCategories();
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Failed to delete category";
      toast.error(message);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingCategory(null);
    fetchCategories();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">Categories</h1>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value as "moyo" | "ngoma")}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="moyo">Moyo</option>
            <option value="ngoma">Ngoma</option>
          </select>
        </div>
        <button
          onClick={() => {
            setEditingCategory(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
        >
          <Plus size={18} /> New Category
        </button>
      </div>

      {showForm ? (
        <div className="mb-6">
          <CategoryForm
            category={editingCategory}
            brand={brand}
            onSuccess={handleFormSuccess}
            onCancel={() => {
              setShowForm(false);
              setEditingCategory(null);
            }}
          />
        </div>
      ) : null}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-hidden rounded-lg border bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Slug</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b hover:bg-slate-50">
                  <td className="px-4 py-3">{cat.name}</td>
                  <td className="px-4 py-3">{cat.slug}</td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <button
                      onClick={() => {
                        setEditingCategory(cat);
                        setShowForm(true);
                      }}
                      className="text-slate-600 hover:text-indigo-600"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      className="text-slate-600 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
