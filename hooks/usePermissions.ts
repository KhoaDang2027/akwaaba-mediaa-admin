"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { normalizeRole, type AppRole } from "@/lib/rbac";

interface JwtPayload {
  sub: string;
  role: string;
  exp: number;
}

export function usePermissions() {
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("admin_jwt");
    if (token) {
      try {
        const decoded = jwtDecode<JwtPayload>(token);
        setRole(normalizeRole(decoded.role));
      } catch {
        setRole(null);
      }
    }
    setLoading(false);
  }, []);

  const hasRole = (allowedRoles: AppRole[]) => {
    return role ? allowedRoles.includes(role) : false;
  };

  const isAdmin = role === "ADMIN";
  const isCurator = role === "CURATOR";
  const isMerchant = role === "MERCHANT";
  const isAdvertiser = role === "ADVERTISER";

  return { role, hasRole, isAdmin, isCurator, isMerchant, isAdvertiser, loading };
}
