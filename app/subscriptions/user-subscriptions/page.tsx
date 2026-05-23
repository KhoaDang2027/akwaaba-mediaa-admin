"use client";

import { useEffect, useState } from "react";
import { adminApi, getAdminUserIdFromToken } from "@app/api/client";
import { Users, RefreshCw } from "lucide-react";

interface UserSubscription {
  id: string;
  user_id: string;
  user_email: string;
  plan_name: string;
  status: string;
  current_period_end: string;
}

const STATUS_STYLE: Record<string, string> = {
  ACTIVE:    "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-700",
  EXPIRED:   "bg-slate-100 text-slate-500",
  TRIALING:  "bg-sky-100 text-sky-700",
};

export default function UserSubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([]);
  const [loading, setLoading]             = useState(true);

  const fetchSubs = () => {
    setLoading(true);
    const userId = getAdminUserIdFromToken();
    if (!userId) { setLoading(false); return; }

    adminApi
      .get(`/billing/subscriptions/${userId}`)
      .then((res) => setSubscriptions(Array.isArray(res.data) ? res.data : []))
      .catch(() => setSubscriptions([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchSubs(); }, []);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {loading ? "Loading…" : `${subscriptions.length} subscription${subscriptions.length !== 1 ? "s" : ""}`}
        </p>
        <button
          onClick={fetchSubs}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* States */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}
        </div>
      ) : subscriptions.length === 0 ? (
        /* ── Empty state ──────────────────────────── */
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
            <Users size={28} className="text-slate-300" />
          </div>
          <p className="text-base font-semibold text-slate-700">No active subscriptions</p>
          <p className="mt-1 max-w-xs text-sm text-slate-400">
            User subscriptions will appear here once subscribers sign up for a plan.
          </p>
        </div>
      ) : (
        /* ── Table ────────────────────────────────── */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">User</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Plan</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Expires</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id} className="border-b last:border-0 transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                        {sub.user_email?.slice(0, 2).toUpperCase() ?? "?"}
                      </div>
                      <span className="text-slate-700">{sub.user_email}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{sub.plan_name}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[sub.status?.toUpperCase()] ?? "bg-slate-100 text-slate-600"}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {sub.current_period_end
                      ? new Date(sub.current_period_end).toLocaleDateString()
                      : "—"}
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
