export const APP_ROLES = ["USER", "ADMIN", "CURATOR", "MERCHANT", "ADVERTISER"] as const;

export type AppRole = (typeof APP_ROLES)[number];

export const ADMIN_ALLOWED_ROLES: AppRole[] = ["ADMIN", "CURATOR", "MERCHANT", "ADVERTISER"];

export const routePermissions: Record<string, AppRole[]> = {
  "/ads": ["ADMIN", "ADVERTISER"],
  "/categories": ["ADMIN", "CURATOR"],
  "/media": ["ADMIN", "CURATOR"],
  "/schedules": ["ADMIN", "CURATOR"],
  "/merchants": ["ADMIN", "MERCHANT"],
  "/subscriptions": ["ADMIN"],
  "/drm": ["ADMIN"],
  "/users": ["ADMIN"],
  "/live": ["ADMIN"],
  "/login": ["ADMIN", "CURATOR", "MERCHANT", "ADVERTISER"],
  "/unauthorized": ["ADMIN", "CURATOR", "MERCHANT", "ADVERTISER"],
};

export function normalizeRole(role: string | null | undefined): AppRole | null {
  if (!role) return null;
  const upper = role.toUpperCase();
  return (APP_ROLES as readonly string[]).includes(upper) ? (upper as AppRole) : null;
}

export function canAccessAdmin(role: string | null | undefined): boolean {
  const normalized = normalizeRole(role);
  if (!normalized) return false;
  return ADMIN_ALLOWED_ROLES.includes(normalized);
}

/** Strip Next.js `basePath` (e.g. `/admin`) so RBAC matches `/media` not `/admin/media`. */
export function stripBasePath(pathname: string, base: string): string {
  if (!base || base === "/") return pathname;
  const prefix = base.endsWith("/") ? base.slice(0, -1) : base;
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
    const rest = pathname.slice(prefix.length) || "/";
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  return pathname;
}

export function canAccessPath(pathname: string, role: string | null | undefined): boolean {
  const normalized = normalizeRole(role);
  if (!normalized) return false;

  // USER is an app end-user role and cannot access back office.
  if (normalized === "USER") return false;

  for (const [route, allowedRoles] of Object.entries(routePermissions)) {
    if (pathname.startsWith(route)) {
      return allowedRoles.includes(normalized);
    }
  }

  // Default admin pages are available for authenticated non-USER roles.
  return canAccessAdmin(normalized);
}
