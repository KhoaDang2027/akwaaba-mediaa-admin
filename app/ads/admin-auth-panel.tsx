"use client";

import { useEffect, useState } from "react";
import { getAdminToken, persistAdminToken, clearAdminToken } from "@app/api/client";

export default function AdminAuthPanel() {
  const [token, setToken] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setToken(getAdminToken());
  }, []);

  function handleSave() {
    if (!token.trim()) return;
    persistAdminToken(token.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function handleClear() {
    clearAdminToken();
    setToken("");
    setSaved(false);
  }

  return (
    <div className="mt-6 border-t border-slate-200 pt-4">
      <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Admin Token</p>
      <textarea
        className="min-h-24 w-full rounded-md border border-slate-300 px-2 py-1 text-xs"
        placeholder="Paste admin_jwt here..."
        value={token}
        onChange={(e) => setToken(e.target.value)}
      />
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-700"
        >
          Save Token
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
        >
          Clear
        </button>
      </div>
      {saved ? <p className="mt-2 text-xs text-emerald-600">Token saved.</p> : null}
    </div>
  );
}
