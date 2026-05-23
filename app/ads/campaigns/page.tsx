"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import axios from "axios";

type Campaign = {
  id: string;
  name: string;
  advertiser_id: string;
  status: string;
  budget_total: number;
  start_date: string;
  end_date: string;
};

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCampaigns() {
      try {
        const res = await adminApi.get("/campaigns");
        setCampaigns(res.data);
      } catch (err: unknown) {
        const message = axios.isAxiosError(err) ? err.message : "Unknown error";
        setError("Failed to load campaigns: " + message);
      } finally {
        setLoading(false);
      }
    }
    fetchCampaigns();
  }, []);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Campaigns</h1>
        <Link
          href="/ads/campaigns/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
        >
          + New Campaign
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-600">Loading campaigns...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="w-full border-collapse text-sm">
            <thead className="admin-table-head">
              <tr>
                <th className="p-3 text-left font-semibold text-slate-700">Name</th>
                <th className="p-3 text-left font-semibold text-slate-700">Advertiser</th>
                <th className="p-3 text-left font-semibold text-slate-700">Status</th>
                <th className="p-3 text-left font-semibold text-slate-700">Budget</th>
                <th className="p-3 text-left font-semibold text-slate-700">Dates</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c) => (
                <tr key={c.id} className="admin-table-row">
                  <td className="p-3">
                    <Link href={`/ads/campaigns/${c.id}`} className="font-medium text-indigo-600 hover:underline">
                      {c.name}
                    </Link>
                  </td>
                  <td className="p-3 font-mono text-xs text-slate-600">{c.advertiser_id}</td>
                  <td className="p-3">
                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                      {c.status}
                    </span>
                  </td>
                  <td className="p-3">{Number(c.budget_total).toFixed(2)}</td>
                  <td className="p-3 text-slate-600">
                    {new Date(c.start_date).toLocaleDateString()} -{" "}
                    {new Date(c.end_date).toLocaleDateString()}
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
