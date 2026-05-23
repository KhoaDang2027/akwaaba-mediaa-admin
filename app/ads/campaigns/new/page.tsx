"use client";

import React, { useState } from "react";
import { adminApi } from "@app/api/client";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function NewCampaignPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    advertiser_id: "",
    name: "",
    objective: "AWARENESS",
    budget_total: "",
    start_date: "",
    end_date: "",
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await adminApi.post("/campaigns", {
        ...form,
        budget_total: Number(form.budget_total),
      });
      router.push("/ads/campaigns");
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.message : "Unknown error";
      alert("Failed to create campaign: " + message);
    } finally {
      setLoading(false);
    }
  }

  function updateField(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-xl font-semibold">New Campaign</h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="mb-1 block text-sm">Advertiser ID</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.advertiser_id}
            onChange={(e) => updateField("advertiser_id", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Campaign Name</label>
          <input
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Objective</label>
          <select
            className="w-full rounded border px-2 py-1 text-sm"
            value={form.objective}
            onChange={(e) => updateField("objective", e.target.value)}
          >
            <option value="AWARENESS">Awareness</option>
            <option value="CLICKS">Clicks</option>
            <option value="CONVERSIONS">Conversions</option>
          </select>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm">Budget (USD)</label>
            <input
              type="number"
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.budget_total}
              onChange={(e) => updateField("budget_total", e.target.value)}
              required
            />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="mb-1 block text-sm">Start Date</label>
            <input
              type="datetime-local"
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.start_date}
              onChange={(e) => updateField("start_date", e.target.value)}
              required
            />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-sm">End Date</label>
            <input
              type="datetime-local"
              className="w-full rounded border px-2 py-1 text-sm"
              value={form.end_date}
              onChange={(e) => updateField("end_date", e.target.value)}
              required
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          {loading ? "Creating..." : "Create Campaign"}
        </button>
      </form>
    </div>
  );
}
