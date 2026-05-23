"use client";

import axios from "axios";
import { jwtDecode } from "jwt-decode";

type JwtPayload = {
  sub?: string;
  userId?: string;
  role?: string;
  exp?: number;
};

const ADMIN_API_BASE_URL =
  process.env.NEXT_PUBLIC_ADMIN_API_BASE_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://localhost:8080/v1"
    : "https://akwaaba.media/api/v1");

export const adminApi = axios.create({
  baseURL: ADMIN_API_BASE_URL,
  timeout: 10000,
});

function readTokenFromCookie(): string {
  if (typeof document === "undefined") return "";
  const raw = document.cookie
    .split("; ")
    .find((row) => row.startsWith("admin_jwt="));
  if (!raw) return "";
  const [, value] = raw.split("=");
  return (value ?? "").trim();
}

export function getAdminToken(): string {
  if (typeof window === "undefined") return "";
  const fromSession = sessionStorage.getItem("admin_jwt") || "";
  if (fromSession.trim()) return fromSession.trim();
  return readTokenFromCookie();
}

export function persistAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  const trimmed = token.trim();
  sessionStorage.setItem("admin_jwt", trimmed);
  document.cookie = `admin_jwt=${trimmed}; path=/; max-age=604800; samesite=lax`;
}

export function clearAdminToken(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem("admin_jwt");
  document.cookie = "admin_jwt=; path=/; max-age=0; samesite=lax";
}

export function decodeAdminToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}

export function getAdminUserIdFromToken(): string | null {
  const token = getAdminToken();
  if (!token) return null;
  const payload = decodeAdminToken(token);
  return payload?.sub || payload?.userId || null;
}

adminApi.interceptors.request.use((config) => {
  const token = getAdminToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearAdminToken();
    }
    return Promise.reject(error);
  },
);
