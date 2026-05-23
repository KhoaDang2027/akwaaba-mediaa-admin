"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import { Shield, RefreshCw, Plus, CheckCircle, XCircle } from "lucide-react";
import axios from "axios";

interface DrmPolicy {
  id: string;
  name: string;
  provider: string;
  license_type: string;
  content_count: number;
  status: string;
  created_at: string;
}

const PROVIDER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  widevine:  { bg: "bg-sky-50",    text: "text-sky-700",    border: "border-sky-100" },
  playready: { bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-100" },
  fairplay:  { bg: "bg-slate-50",  text: "text-slate-700",  border: "border-slate-100" },
};

export default function DrmPage() {
  const [policies, setPolicies] = useState<DrmPolicy[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");

  const fetchPolicies = () => {
    setLoading(true);
    setError("");
    adminApi
      .get("/cms/drm/policies")
      .then((res) => setPolicies(res.data.items ?? []))
      .catch((err: unknown) => {
        setError(axios.isAxiosError(err) ? err.message : "Failed to load DRM policies");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPolicies(); }, []);

  const providers = ["widevine", "playready", "fairplay"];
  const configuredProviders = new Set(policies.map((p) => p.provider.toLowerCase()));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">DRM Management</h1>
          <p className="mt-0.5 text-sm text-slate-500">Digital Rights Management policies & provider status</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchPolicies}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
            <Plus size={15} /> New Policy
          </button>
        </div>
      </div>

      {/* Provider Cards */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Provider Status</h2>
        <div className="grid grid-cols-3 gap-4">
          {providers.map((p) => {
            const configured = configuredProviders.has(p);
            const c = PROVIDER_COLORS[p] ?? { bg: "bg-slate-50", text: "text-slate-700", border: "border-slate-100" };
            return (
              <div key={p} className={`rounded-xl border ${c.border} ${c.bg} p-4`}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-sm">
                    <Shield size={16} className={c.text} />
                  </div>
                  {configured ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                      <CheckCircle size={10} /> Configured
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                      <XCircle size={10} /> Not set
                    </span>
                  )}
                </div>
                <p className={`font-semibold capitalize ${c.text}`}>{p}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {policies.filter((pol) => pol.provider.toLowerCase() === p).length} polic{policies.filter((pol) => pol.provider.toLowerCase() === p).length === 1 ? "y" : "ies"}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Policies Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-semibold text-slate-800">DRM Policies</h2>
          <span className="text-xs text-slate-400">{policies.length} policies</span>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-600">{error}</div>
        ) : policies.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <Shield size={24} className="mb-2 text-slate-300" />
            <p className="font-medium text-slate-600">No DRM policies</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Policy Name</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Provider</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Type</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Content</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Created</th>
              </tr>
            </thead>
            <tbody>
              {policies.map((p) => (
                <tr key={p.id} className="border-b last:border-0 transition hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${PROVIDER_COLORS[p.provider.toLowerCase()]?.text ?? "text-slate-600"} ${PROVIDER_COLORS[p.provider.toLowerCase()]?.bg ?? "bg-slate-100"}`}>
                      {p.provider}
                    </span>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600">{p.license_type}</td>
                  <td className="px-4 py-3 text-slate-600">{p.content_count}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${p.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
