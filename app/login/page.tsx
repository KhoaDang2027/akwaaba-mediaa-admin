"use client";

import { loginAdminWithCredentials } from "@app/api/auth";
import { getAdminToken, persistAdminToken } from "@app/api/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";

export default function LoginPage() {
  const router = useRouter();

  // Client-side guard: if already logged in, go straight to Dashboard
  useEffect(() => {
    if (getAdminToken()) {
      router.replace("/");
    }
  }, [router]);
  const [mode, setMode] = useState<"credentials" | "token">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const isDev = process.env.NODE_ENV === "development";

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await loginAdminWithCredentials(email, password);
      const tokenFromApi = (data?.token as string | undefined) ?? "";
      if (!tokenFromApi) {
        toast.error("Login failed: token not found in response.");
        return;
      }
      persistAdminToken(tokenFromApi);
      toast.success("Login successful.");
      router.push("/");
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Login failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleTokenLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = token.trim();
    if (!trimmed) {
      toast.error("Please provide admin JWT.");
      return;
    }
    persistAdminToken(trimmed);
    toast.success("Logged in with token.");
    router.push("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-xl rounded-xl border bg-white p-6 shadow-panel">
        <h1 className="mb-2 text-2xl font-bold">Akwaaba Admin Login</h1>
        <p className="mb-4 text-sm text-slate-600">Use your admin credentials to access back office.</p>

        {isDev ? (
          <button
            type="button"
            onClick={() => setMode((prev) => (prev === "credentials" ? "token" : "credentials"))}
            className="mb-4 text-sm text-indigo-600 hover:underline"
          >
            Switch to {mode === "credentials" ? "Token" : "Credentials"} Login
          </button>
        ) : null}

        {mode === "credentials" ? (
          <form onSubmit={handleCredentialsLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 py-2 text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleTokenLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">JWT Token</label>
              <textarea
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="min-h-32 w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-sm"
                placeholder="eyJhbGciOi..."
                required
              />
            </div>
            <button type="submit" className="w-full rounded-md bg-indigo-600 py-2 text-white hover:bg-indigo-700">
              Login with Token
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
