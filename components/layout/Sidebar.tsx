"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  clearAdminToken,
  decodeAdminToken,
  getAdminToken,
  persistAdminToken,
} from "@/app/api/client";
import type { AppRole } from "@/lib/rbac";
import {
  BarChart3,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Radio,
  Shield,
  Store,
  Users,
  Video,
} from "lucide-react";
import { usePermissions } from "@/hooks/usePermissions";
import toast from "react-hot-toast";

const NAV = [
  { name: "Dashboard",    href: "/",              icon: LayoutDashboard, roles: ["ADMIN","CURATOR","MERCHANT","ADVERTISER"] as AppRole[] },
  { name: "Media",        href: "/media",          icon: Video,           roles: ["ADMIN","CURATOR"] as AppRole[] },
  { name: "Categories",   href: "/categories",     icon: FolderTree,      roles: ["ADMIN","CURATOR"] as AppRole[] },
  { name: "Merchants",    href: "/merchants",      icon: Store,           roles: ["ADMIN","MERCHANT"] as AppRole[] },
  { name: "Live Console", href: "/live",            icon: Radio,           roles: ["ADMIN"] as AppRole[] },
  { name: "Subscriptions",href: "/subscriptions",  icon: CreditCard,      roles: ["ADMIN"] as AppRole[] },
  { name: "DRM",          href: "/drm",            icon: Shield,          roles: ["ADMIN"] as AppRole[] },
  { name: "Users",        href: "/users",          icon: Users,           roles: ["ADMIN"] as AppRole[] },
  { name: "Ads",          href: "/ads/campaigns",  icon: BarChart3,       roles: ["ADMIN","ADVERTISER"] as AppRole[] },
];

const ROLE_COLOR: Record<string, string> = {
  ADMIN:      "bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30",
  CURATOR:    "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30",
  ADVERTISER: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30",
  MERCHANT:   "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/30",
};

export default function Sidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { hasRole, role, loading } = usePermissions();
  const [token, setToken]           = useState("");
  const [devOpen, setDevOpen]       = useState(false);
  const isDev = process.env.NODE_ENV === "development";

  // Sync token from sessionStorage after mount to avoid SSR hydration mismatch
  useEffect(() => {
    setToken(getAdminToken());
  }, []);

  const items = useMemo(
    () => (loading ? [] : NAV.filter((i) => hasRole(i.roles))),
    [hasRole, loading],
  );

  const tokenPayload = useMemo(() => decodeAdminToken(token), [token]);
  const payloadRec   = tokenPayload as Record<string, unknown> | null;
  const userLabel =
    typeof payloadRec?.email === "string"   ? payloadRec.email :
    typeof tokenPayload?.sub === "string"   ? tokenPayload.sub :
    "Signed-in user";

  const saveToken = () => {
    const t = token.trim();
    if (!t) { toast.error("Please enter a token."); return; }
    persistAdminToken(t);
    const p = decodeAdminToken(t);
    if (!p?.role) toast("Token saved, but role claim not found.");
    toast.success("Admin token saved.");
    router.refresh();
  };

  const logout = () => {
    clearAdminToken();
    setToken("");
    toast.success("Signed out.");
    router.push("/login");
  };

  const roleBadge = ROLE_COLOR[role ?? ""] ?? "bg-slate-700 text-slate-300 ring-1 ring-slate-600";

  return (
    <aside
      style={{ background: "linear-gradient(180deg,#0d1117 0%,#0d1117 60%,#0f1324 100%)" }}
      className="sticky top-0 flex h-screen w-72 shrink-0 flex-col border-r border-white/[0.07]"
    >
      {/* ── Brand ─────────────────────────────────────── */}
      <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-5">
        <div
          style={{ background: "linear-gradient(135deg,#f5b700 0%,#fbbf24 100%)" }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-lg shadow-amber-500/30"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-[15px] font-bold leading-tight text-white">Akwaaba Admin</p>
          <p className="text-[11px] text-slate-400">Back Office</p>
        </div>
      </div>

      {/* ── Role badge ────────────────────────────────── */}
      <div className="px-4 py-3">
        <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${roleBadge}`}>
          {role ?? "Unknown"}
        </span>
      </div>

      {/* ── Nav ───────────────────────────────────────── */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-2">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/" || pathname === ""
              : !!pathname && (pathname === item.href || pathname.startsWith(item.href + "/"));
          return (
            <Link key={item.href} href={item.href}>
              {active ? (
                <span className="flex items-center gap-3 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-900/40">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/20">
                    <item.icon size={15} className="text-white" />
                  </span>
                  {item.name}
                </span>
              ) : (
                <span className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/[0.07] hover:text-white">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] transition group-hover:bg-white/[0.12]">
                    <item.icon size={15} className="text-slate-400 transition group-hover:text-white" />
                  </span>
                  {item.name}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* ── Footer ────────────────────────────────────── */}
      <div className="border-t border-white/[0.07] px-3 py-3 space-y-2">
        {/* Account info */}
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/30 text-xs font-bold text-indigo-300 uppercase ring-1 ring-indigo-400/30">
            {userLabel.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-slate-200">{userLabel}</p>
            <p className="text-[10px] text-slate-500">Signed in</p>
          </div>
        </div>

        {/* Dev tools (collapsed by default) */}
        {isDev && (
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setDevOpen((p) => !p)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:text-white"
            >
              <span>Dev Tools</span>
              {devOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
            {devOpen && (
              <div className="px-3 pb-3">
                <textarea
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  rows={4}
                  className="w-full resize-none rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-xs text-slate-200 placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none"
                  placeholder="Paste JWT token…"
                />
                <div className="mt-1.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={saveToken}
                    className="flex-1 rounded-lg bg-indigo-600 py-1 text-xs font-medium text-white hover:bg-indigo-500"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex-1 rounded-lg border border-white/10 py-1 text-xs text-slate-300 hover:bg-white/10"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Logout */}
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
