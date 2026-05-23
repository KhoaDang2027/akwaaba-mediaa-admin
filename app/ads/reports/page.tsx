"use client";

import { useState, useEffect } from "react";
import { adminApi } from "@app/api/client";
import axios from "axios";

type Report = {
  impressions: number;
  clicks: number;
  ctr: number;
  spend: number;
  ecpm: number;
};

export default function AdsReportsPage() {
  const [advertiserId, setAdvertiserId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchReport() {
    if (!advertiserId) return;
    setLoading(true);
    try {
      const res = await adminApi.get(`/report/advertiser/${advertiserId}/overview`, {
        params: { from: from || undefined, to: to || undefined },
      });
      setReport(res.data);
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Unknown error";
      alert("Failed to load report: " + message);
    }
    setLoading(false);
  }

  useEffect(() => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    setTo(now.toISOString().slice(0, 16));
    setFrom(weekAgo.toISOString().slice(0, 16));
  }, []);

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-xl font-semibold">Advertiser Reports</h1>
      <div className="mb-4 flex items-end gap-4">
        <div className="flex-1">
          <label className="mb-1 block text-sm">Advertiser ID</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={advertiserId}
            onChange={(e) => setAdvertiserId(e.target.value)}
            placeholder="advertiser UUID"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">From</label>
          <input
            type="datetime-local"
            className="rounded border px-2 py-1 text-sm"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">To</label>
          <input
            type="datetime-local"
            className="rounded border px-2 py-1 text-sm"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <button onClick={fetchReport} className="rounded bg-indigo-600 px-4 py-2 text-sm text-white">
          {loading ? "Loading..." : "Run"}
        </button>
      </div>
      {report && (
        <div className="rounded border bg-slate-50 p-4">
          <h2 className="mb-2 font-semibold">Overview</h2>
          <p className="text-sm">
            Impressions: <span className="font-mono">{report.impressions}</span>
          </p>
          <p className="text-sm">
            Clicks: <span className="font-mono">{report.clicks}</span>
          </p>
          <p className="text-sm">
            CTR: <span className="font-mono">{(report.ctr * 100).toFixed(2)}%</span>
          </p>
          <p className="text-sm">
            Spend: $ <span className="font-mono">{Number(report.spend).toFixed(2)}</span>
          </p>
          <p className="text-sm">
            eCPM: $ <span className="font-mono">{Number(report.ecpm).toFixed(2)}</span>
          </p>
        </div>
      )}
    </div>
  );
}
