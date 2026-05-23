"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import { Radio, Calendar, Users, RefreshCw, Zap, ExternalLink } from "lucide-react";
import axios from "axios";

interface LiveStream {
  id: string;
  title: string;
  status: "live" | "scheduled" | "ended";
  thumbnail_url: string | null;
  hls_url: string | null;
  start_time: string | null;
  end_time: string | null;
}

const STATUS_STYLE: Record<string, string> = {
  live:      "bg-rose-100 text-rose-700",
  scheduled: "bg-amber-100 text-amber-700",
  ended:     "bg-slate-100 text-slate-500",
};

export default function LiveConsolePage() {
  const [streams, setStreams]   = useState<LiveStream[]>([]);
  const [loading, setLoading]  = useState(true);
  const [error, setError]      = useState("");

  const fetchStreams = () => {
    setLoading(true);
    setError("");
    adminApi
      .get("/cms/live/streams")
      .then((res) => setStreams(res.data.items ?? []))
      .catch((err: unknown) => {
        setError(axios.isAxiosError(err) ? err.message : "Failed to load streams");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchStreams(); }, []);

  const liveCount      = streams.filter((s) => s.status === "live").length;
  const scheduledCount = streams.filter((s) => s.status === "scheduled").length;

  const STATS = [
    { label: "Live Now",     value: String(liveCount),      icon: Radio,    color: "text-rose-500",    bg: "bg-rose-50",   border: "border-rose-100" },
    { label: "Live Viewers", value: "—",                    icon: Users,    color: "text-indigo-500",  bg: "bg-indigo-50", border: "border-indigo-100" },
    { label: "Scheduled",    value: String(scheduledCount), icon: Calendar, color: "text-amber-500",   bg: "bg-amber-50",  border: "border-amber-100" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Console</h1>
          <p className="mt-0.5 text-sm text-slate-500">Monitor prime channels and live streams</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchStreams}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-rose-700">
            <Radio size={15} /> New Stream
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {STATS.map((s) => (
          <div key={s.label} className={`flex items-center gap-3 rounded-xl border ${s.border} ${s.bg} p-4`}>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm">
              <s.icon size={18} className={s.color} />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Streams Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="font-semibold text-slate-800">Prime Channels</h2>
          <span className="text-xs text-slate-400">{streams.length} channels</span>
        </div>

        {loading ? (
          <div className="space-y-2 p-4">
            {[1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-red-600">{error}</div>
        ) : streams.length === 0 ? (
          <div className="flex flex-col items-center py-14 text-center">
            <Zap size={24} className="mb-2 text-slate-300" />
            <p className="font-medium text-slate-600">No streams configured</p>
            <p className="mt-1 text-sm text-slate-400">Set up prime channels in your database to see them here.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Channel</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Schedule</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">HLS</th>
              </tr>
            </thead>
            <tbody>
              {streams.map((s) => (
                <tr key={s.id} className="border-b last:border-0 transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {s.thumbnail_url ? (
                        <img src={s.thumbnail_url} alt="" className="h-8 w-14 rounded object-cover" />
                      ) : (
                        <div className="flex h-8 w-14 items-center justify-center rounded bg-slate-100">
                          <Radio size={12} className="text-slate-400" />
                        </div>
                      )}
                      <p className="font-medium text-slate-800">{s.title}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[s.status] ?? "bg-slate-100 text-slate-500"}`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {s.start_time ? (
                      <>
                        {new Date(s.start_time).toLocaleString()} →{" "}
                        {s.end_time ? new Date(s.end_time).toLocaleTimeString() : "—"}
                      </>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {s.hls_url ? (
                      <a href={s.hls_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-indigo-600 hover:underline">
                        <ExternalLink size={11} /> View HLS
                      </a>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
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
