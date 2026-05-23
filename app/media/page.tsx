"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import { Film, Search, RefreshCw, Upload, X, Plus } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";

interface MediaItem {
  id: string;
  title: string;
  brand_vertical: string | null;
  duration_sec: number | null;
  status: string | null;
  poster_url: string | null;
  created_at: string;
}

const STATUS_STYLE: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-700",
  draft:     "bg-amber-100 text-amber-700",
  archived:  "bg-slate-100 text-slate-500",
};

const BRAND_VERTICALS = [
  "AKWAABA_PRIME",
  "SOKOLIVE",
  "MOYO_PLAY",
  "moyo",
  "ngoma_flow",
  "news",
];

function fmtDuration(sec: number | null): string {
  if (!sec) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  brand_vertical: "AKWAABA_PRIME",
  duration_sec: "",
  release_year: "",
  language: "",
  rating: "",
  poster_url: "",
  thumbnail_url: "",
  playback_url: "",
};

export default function MediaPage() {
  const [items, setItems]       = useState<MediaItem[]>([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [search, setSearch]     = useState("");
  const [page, setPage]         = useState(1);
  const [showUpload, setShowUpload] = useState(false);
  const PAGE_SIZE = 20;

  const fetchMedia = (pg = page, q = search) => {
    setLoading(true);
    setError("");
    const params: Record<string, string | number> = { page: pg, page_size: PAGE_SIZE };
    if (q) params.brand_vertical = q;
    adminApi
      .get("/media", { params })
      .then((res) => {
        setItems(res.data.items ?? []);
        setTotal(res.data.total ?? res.data.items?.length ?? 0);
      })
      .catch((err: unknown) => {
        setError(axios.isAxiosError(err) ? err.message : "Failed to load media");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMedia(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMedia(1, search);
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Media Library</h1>
          <p className="mt-0.5 text-sm text-slate-500">{total} media items</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchMedia()}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Upload size={15} /> Upload Content
          </button>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Filter by brand vertical..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          />
        </div>
        <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          Filter
        </button>
        {search && (
          <button type="button" onClick={() => { setSearch(""); fetchMedia(1, ""); }}
            className="text-sm text-slate-500 hover:text-slate-700 underline">
            Clear
          </button>
        )}
      </form>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-slate-100" />)}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm">
              <thead className="border-b bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Title</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Brand Vertical</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Duration</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600">Added</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-sm text-slate-400">
                      <Film size={24} className="mx-auto mb-2 text-slate-300" />
                      No media found
                    </td>
                  </tr>
                ) : items.map((item) => (
                  <tr key={item.id} className="border-b last:border-0 transition hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {item.poster_url ? (
                          <img src={item.poster_url} alt="" className="h-8 w-12 rounded object-cover" />
                        ) : (
                          <div className="flex h-8 w-12 items-center justify-center rounded bg-slate-100">
                            <Film size={12} className="text-slate-400" />
                          </div>
                        )}
                        <p className="font-medium text-slate-800 max-w-xs truncate">{item.title}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 capitalize">{item.brand_vertical ?? "—"}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDuration(item.duration_sec ?? null)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLE[item.status?.toLowerCase() ?? ""] ?? "bg-slate-100 text-slate-600"}`}>
                        {item.status ?? "unknown"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {item.created_at ? new Date(item.created_at).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500">Page {page} of {totalPages} · {total} items</p>
              <div className="flex gap-2">
                <button disabled={page === 1}
                  onClick={() => { const p = page - 1; setPage(p); fetchMedia(p); }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                  Previous
                </button>
                <button disabled={page >= totalPages}
                  onClick={() => { const p = page + 1; setPage(p); fetchMedia(p); }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40">
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => {
            setShowUpload(false);
            fetchMedia(1, "");
          }}
        />
      )}
    </div>
  );
}

/* ── Upload Modal ─────────────────────────────── */
function UploadModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const set = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title is required"); return; }

    setSaving(true);
    try {
      await adminApi.post("/media/ingest", {
        title:          form.title.trim(),
        description:    form.description.trim() || undefined,
        brand_vertical: form.brand_vertical || undefined,
        duration_sec:   form.duration_sec ? Number(form.duration_sec) * 60 : undefined,
        release_year:   form.release_year  ? Number(form.release_year)  : undefined,
        language:       form.language.trim()  || undefined,
        rating:         form.rating.trim()    || undefined,
        poster_url:     form.poster_url.trim()    || undefined,
        thumbnail_url:  form.thumbnail_url.trim()  || undefined,
        playback_url:   form.playback_url.trim()   || undefined,
      });
      toast.success("Media item created successfully");
      onSuccess();
    } catch (err: unknown) {
      toast.error(axios.isAxiosError(err) ? (err.response?.data?.error ?? err.message) : "Failed to create media");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Upload Content</h2>
            <p className="text-xs text-slate-500">Add a new media item to the library</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex-1 space-y-4 px-6 py-5">

            {/* Title */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={set("title")}
                placeholder="e.g. Prime Evening News"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Description</label>
              <textarea
                value={form.description}
                onChange={set("description")}
                placeholder="Short description of the content..."
                rows={3}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none resize-none"
              />
            </div>

            {/* Brand Vertical + Duration */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Brand Vertical</label>
                <select
                  value={form.brand_vertical}
                  onChange={set("brand_vertical")}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none"
                >
                  {BRAND_VERTICALS.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Duration (minutes)</label>
                <input
                  type="number"
                  min={0}
                  value={form.duration_sec}
                  onChange={set("duration_sec")}
                  placeholder="e.g. 45"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
                />
              </div>
            </div>

            {/* Language + Rating + Year */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Language</label>
                <input
                  type="text"
                  value={form.language}
                  onChange={set("language")}
                  placeholder="en"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Rating</label>
                <input
                  type="text"
                  value={form.rating}
                  onChange={set("rating")}
                  placeholder="PG-13"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Release Year</label>
                <input
                  type="number"
                  value={form.release_year}
                  onChange={set("release_year")}
                  placeholder="2026"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none"
                />
              </div>
            </div>

            {/* Playback URL */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Playback URL (HLS)</label>
              <input
                type="url"
                value={form.playback_url}
                onChange={set("playback_url")}
                placeholder="https://cdn.example.com/stream/master.m3u8"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>

            {/* Poster URL */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Poster URL</label>
              <input
                type="url"
                value={form.poster_url}
                onChange={set("poster_url")}
                placeholder="https://cdn.example.com/poster.jpg"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
              {form.poster_url && (
                <img src={form.poster_url} alt="" className="mt-2 h-20 w-32 rounded-lg object-cover ring-1 ring-slate-200"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
              )}
            </div>

            {/* Thumbnail URL */}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Thumbnail URL</label>
              <input
                type="url"
                value={form.thumbnail_url}
                onChange={set("thumbnail_url")}
                placeholder="https://cdn.example.com/thumb.jpg"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 border-t bg-slate-50 px-6 py-4">
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Plus size={15} />
              {saving ? "Creating…" : "Create Media Item"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
