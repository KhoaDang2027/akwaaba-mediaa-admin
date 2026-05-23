"use client";

import AppShell from "@/components/layout/AppShell";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { adminApi, getAdminToken } from "@/app/api/client";
import Link from "next/link";
import {
  Users,
  BarChart3,
  Video,
  FolderTree,
  TrendingUp,
  ArrowRight,
  Activity,
} from "lucide-react";

interface StatCard {
  label: string;
  value: string | number;
  sub: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

interface Campaign {
  id: string;
  name: string;
  status: string;
  budget_total: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [categories, setCategories] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      router.replace("/login");
      return;
    }
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    Promise.allSettled([
      adminApi.get("/campaigns"),
      adminApi.get("/cms/moyo/categories"),
    ]).then(([c, cat]) => {
      if (c.status === "fulfilled") setCampaigns(c.value.data ?? []);
      if (cat.status === "fulfilled") setCategories(cat.value.data ?? []);
      setLoading(false);
    });
  }, []);

  const activeCampaigns = campaigns.filter((c) => c.status === "ACTIVE").length;

  const stats: StatCard[] = [
    {
      label: "Active Campaigns",
      value: loading ? "—" : activeCampaigns,
      sub: `${campaigns.length} total`,
      icon: BarChart3,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Categories",
      value: loading ? "—" : categories.length,
      sub: "VOD categories",
      icon: FolderTree,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Total Revenue",
      value: loading ? "—" : `$${campaigns.reduce((s, c) => s + Number(c.budget_total ?? 0), 0).toFixed(0)}`,
      sub: "Budget allocated",
      icon: TrendingUp,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Platform Status",
      value: "Live",
      sub: "All systems operational",
      icon: Activity,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  const quickLinks = [
    { label: "Manage Media",        href: "/media",          icon: Video,      desc: "Upload & organize content" },
    { label: "Manage Users",        href: "/users",          icon: Users,      desc: "User accounts & roles" },
    { label: "Ad Campaigns",        href: "/ads/campaigns",  icon: BarChart3,  desc: "Create & track campaigns" },
    { label: "VOD Categories",      href: "/categories",     icon: FolderTree, desc: "Organize video library" },
  ];

  if (!authChecked) {
    return null;
  }

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome back. Here&apos;s what&apos;s happening on Akwaaba Media.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{s.label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{s.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{s.sub}</p>
                </div>
                <div className={`rounded-xl p-2.5 ${s.bg}`}>
                  <s.icon size={20} className={s.color} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Links + Recent Campaigns */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Quick Access */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-semibold text-slate-700">Quick Access</h2>
            <div className="grid grid-cols-2 gap-3">
              {quickLinks.map((q) => (
                <Link
                  key={q.href}
                  href={q.href}
                  className="group flex flex-col gap-1.5 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50"
                >
                  <q.icon size={18} className="text-indigo-500 transition group-hover:text-indigo-700" />
                  <p className="text-sm font-medium text-slate-800">{q.label}</p>
                  <p className="text-xs text-slate-400">{q.desc}</p>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Campaigns */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700">Recent Campaigns</h2>
              <Link href="/ads/campaigns" className="flex items-center gap-1 text-xs text-indigo-600 hover:underline">
                View all <ArrowRight size={12} />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
                ))}
              </div>
            ) : campaigns.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No campaigns yet</p>
            ) : (
              <div className="space-y-2">
                {campaigns.slice(0, 5).map((c) => (
                  <Link
                    key={c.id}
                    href={`/ads/campaigns/${c.id}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 transition hover:bg-slate-50"
                  >
                    <span className="text-sm font-medium text-slate-800">{c.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        c.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {c.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
