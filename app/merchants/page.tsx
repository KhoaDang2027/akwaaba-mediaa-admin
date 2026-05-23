"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import { Store, Plus, Search, RefreshCw } from "lucide-react";
import axios from "axios";

interface Merchant {
  id: string;
  name: string | null;
  status: string;
  email: string | null;
  full_name: string | null;
  user_role: string | null;
  created_at: string;
}

const STATUS_STYLE: Record<string, string> = {
  VERIFIED: "bg-emerald-100 text-emerald-700",
  PENDING:  "bg-amber-100 text-amber-700",
  INACTIVE: "bg-slate-100 text-slate-500",
};

export default function MerchantsPage() {
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [total, setTotal]         = useState(0);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [search, setSearch]       = useState("");

  const fetchMerchants = (q = search) => {
    setLoading(true);
    setError("");
    const params: Record<string, string | number> = { page: 1, page_size: 100 };
    if (q) params.search = q;

    adminApi
      .get("/merchant/admin/list", { params })
      .then((res) => {
        setMerchants(res.data.items ?? []);
        setTotal(res.data.total ?? 0);
      })
      .catch((err: unknown) => {
        setError(axios.isAxiosError(err) ? err.message : "Failed to load merchants");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMerchants(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMerchants(search);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Merchants</h1>
          <p className="mt-0.5 text-sm text-slate-500">{total} content partners</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchMerchants()}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
            <Plus size={15} /> Add Merchant
          </button>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          />
        </div>
        <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          Search
        </button>
      </form>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Merchant</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Owner</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Since</th>
              </tr>
            </thead>
            <tbody>
              {merchants.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-sm text-slate-400">
                    <Store size={24} className="mx-auto mb-2 text-slate-300" />
                    No merchants found
                  </td>
                </tr>
              ) : merchants.map((m) => (
                <tr key={m.id} className="border-b last:border-0 transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-xs font-bold text-purple-600 uppercase">
                        {(m.name ?? "M").slice(0, 2)}
                      </div>
                      <p className="font-medium text-slate-800">{m.name ?? "Unnamed"}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-700">{m.full_name ?? "—"}</p>
                    <p className="text-xs text-slate-400">{m.email ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[m.status?.toUpperCase()] ?? "bg-slate-100 text-slate-600"}`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {m.created_at ? new Date(m.created_at).toLocaleDateString() : "—"}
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
