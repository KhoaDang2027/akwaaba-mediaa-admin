"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import axios from "axios";

export const dynamic = "force-dynamic";

export default function NewLineItemPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    campaign_id: "",
    name: "",
    cpm_bid: "",
    max_impressions: "",
    pacing_type: "EVEN",
    regions: "",
    devices: "",
    segments: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const campaignId = query.get("campaign_id") || "";
    setForm((prev) => ({ ...prev, campaign_id: campaignId }));
  }, []);

  function updateField(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const targeting = {
      regions: form.regions ? form.regions.split(",").map((r) => r.trim()) : [],
      devices: form.devices ? form.devices.split(",").map((d) => d.trim()) : [],
      segments: form.segments ? form.segments.split(",").map((s) => s.trim()) : [],
    };

    try {
      await adminApi.post("/line-items", {
        campaign_id: form.campaign_id,
        name: form.name,
        cpm_bid: Number(form.cpm_bid),
        max_impressions: form.max_impressions ? Number(form.max_impressions) : undefined,
        pacing_type: form.pacing_type,
        targeting,
      });

      router.push(`/ads/campaigns/${form.campaign_id}`);
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Unknown error";
      setError("Failed to create line item: " + message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-xl font-semibold">New Line Item</h1>
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm">Campaign ID</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.campaign_id}
            onChange={(e) => updateField("campaign_id", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Name</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm">CPM Bid (USD)</label>
            <input
              type="number"
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.cpm_bid}
              onChange={(e) => updateField("cpm_bid", e.target.value)}
              required
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm">Max Impressions</label>
            <input
              type="number"
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.max_impressions}
              onChange={(e) => updateField("max_impressions", e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm">Pacing</label>
          <select
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.pacing_type}
            onChange={(e) => updateField("pacing_type", e.target.value)}
          >
            <option value="EVEN">Even</option>
            <option value="ASAP">ASAP</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm">Regions (comma separated)</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.regions}
            onChange={(e) => updateField("regions", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Devices (WEB,ANDROID,IOS,TV)</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.devices}
            onChange={(e) => updateField("devices", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Audience Segments</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.segments}
            onChange={(e) => updateField("segments", e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save Line Item"}
        </button>
      </form>
    </div>
  );
}
