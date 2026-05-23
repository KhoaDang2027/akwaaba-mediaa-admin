"use client";

import axios from "axios";
import { adminApi } from "./client";

type LoginResponse = {
  token: string;
  user?: {
    id: string;
    email: string;
    role: string;
  };
};

const USER_API_BASE_URL = process.env.NEXT_PUBLIC_USER_API_BASE_URL;

export async function loginAdminWithCredentials(email: string, password: string): Promise<LoginResponse> {
  try {
    const res = await adminApi.post<LoginResponse>("/auth/login", { email, password });
    return res.data;
  } catch (err) {
    if (!USER_API_BASE_URL) {
      throw err;
    }

    // Fallback for environments where /auth/login is not exposed on gateway.
    const userApi = axios.create({
      baseURL: USER_API_BASE_URL,
      timeout: 10000,
    });
    const fallbackRes = await userApi.post<LoginResponse>("/v1/auth/login", { email, password });
    return fallbackRes.data;
  }
}
