"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { adminApi } from "@/app/api/client";
import axios from "axios";

type Campaign = {
  id: string;
  name: string;
  advertiser_id: string;
  status: string;
  budget_total: number;
  budget_spent?: number;
};

type LineItem = {
  id: string;
  name: string;
  cpm_bid: number;
  max_impressions?: number;
  pacing_type: string;
};

type Creative = {
  id: string;
  name?: string;
  line_item_id: string;
  duration_sec: number;
  asset_url: string;
};

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>();
  const campaignId = params?.id ?? "";
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [creatives, setCreatives] = useState<Creative[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        if (!campaignId) return;
        const [campaignRes, lineItemsRes] = await Promise.all([
          adminApi.get(`/campaigns/${campaignId}`),
          adminApi.get("/line-items", { params: { campaign_id: campaignId } }),
        ]);
        const lineItemsData = lineItemsRes.data as LineItem[];
        setCampaign(campaignRes.data);
        setLineItems(lineItemsData);

        const creativeRequests = lineItemsData.map((li) =>
          adminApi.get("/creatives", {
            params: { line_item_id: li.id },
          }),
        );
        const creativeResponses = await Promise.all(creativeRequests);
        const allCreatives: Creative[] = creativeResponses.flatMap((res, idx) =>
          (res.data as Omit<Creative, "line_item_id">[]).map((c) => ({
            ...c,
            line_item_id: lineItemsData[idx].id,
          })),
        );
        setCreatives(allCreatives);
      } catch (err: unknown) {
        const message = axios.isAxiosError(err) ? err.message : "Unknown error";
        setError("Failed to load campaign details: " + message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [campaignId]);

  if (loading) {
    return <p className="text-sm text-slate-600">Loading campaign details...</p>;
  }

  if (!campaign) {
    return <p className="text-sm text-red-600">Campaign not found.</p>;
  }

  return (
    <div className="space-y-8">
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <div>
        <h1 className="mb-2 text-xl font-semibold">{campaign.name}</h1>
        <p className="text-sm text-slate-600">
          Advertiser: {campaign.advertiser_id} · Status: {campaign.status}
        </p>
        <p className="text-sm text-slate-600">
          Budget: ${Number(campaign.budget_total).toFixed(2)} · Spent: $
          {Number(campaign.budget_spent || 0).toFixed(2)}
        </p>
      </div>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Line Items</h2>
          <Link
            href={`/ads/line-items/new?campaign_id=${campaign.id}`}
            className="rounded bg-slate-900 px-3 py-1 text-xs text-white"
          >
            New Line Item
          </Link>
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-slate-100">
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">CPM Bid</th>
              <th className="p-2 text-left">Max Imps</th>
              <th className="p-2 text-left">Pacing</th>
            </tr>
          </thead>
          <tbody>
            {lineItems.map((li) => (
              <tr key={li.id} className="border-b">
                <td className="p-2">{li.name}</td>
                <td className="p-2">${Number(li.cpm_bid).toFixed(2)}</td>
                <td className="p-2">{li.max_impressions || "—"}</td>
                <td className="p-2">{li.pacing_type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-semibold">Creatives</h2>
          <Link
            href={`/ads/creatives/new?campaign_id=${campaign.id}`}
            className="rounded bg-slate-900 px-3 py-1 text-xs text-white"
          >
            New Creative
          </Link>
        </div>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b bg-slate-100">
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">Line Item</th>
              <th className="p-2 text-left">Duration</th>
              <th className="p-2 text-left">Asset</th>
            </tr>
          </thead>
          <tbody>
            {creatives.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="p-2">{c.name || c.id}</td>
                <td className="p-2">{c.line_item_id}</td>
                <td className="p-2">{c.duration_sec}s</td>
                <td className="p-2">
                  <a href={c.asset_url} target="_blank" className="text-indigo-600 hover:underline">
                    View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
