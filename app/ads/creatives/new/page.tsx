"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import axios from "axios";

export const dynamic = "force-dynamic";

export default function NewCreativePage() {
  const router = useRouter();
  const [defaultCampaignId, setDefaultCampaignId] = useState("");
  const [form, setForm] = useState({
    line_item_id: "",
    name: "",
    asset_url: "",
    duration_sec: "",
    click_url: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setDefaultCampaignId(query.get("campaign_id") || "");
  }, []);

  function updateField(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await adminApi.post("/creatives", {
        ...form,
        duration_sec: Number(form.duration_sec),
      });
      router.push(defaultCampaignId ? `/ads/campaigns/${defaultCampaignId}` : "/ads/campaigns");
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Unknown error";
      setError("Failed to create creative: " + message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-xl font-semibold">New Creative</h1>
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm">Line Item ID</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.line_item_id}
            onChange={(e) => updateField("line_item_id", e.target.value)}
            placeholder="Line item associated to this creative"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Name</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Asset URL (HLS/MP4)</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.asset_url}
            onChange={(e) => updateField("asset_url", e.target.value)}
            required
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm">Duration (sec)</label>
            <input
              type="number"
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.duration_sec}
              onChange={(e) => updateField("duration_sec", e.target.value)}
              required
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm">Click URL</label>
            <input
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.click_url}
              onChange={(e) => updateField("click_url", e.target.value)}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {loading ? "Creating..." : "Create Creative"}
        </button>
      </form>
    </div>
  );
}
