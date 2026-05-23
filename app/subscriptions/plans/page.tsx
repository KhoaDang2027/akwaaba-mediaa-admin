"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@app/api/client";
import { Plus, Edit, Trash2, CreditCard, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";

interface Plan {
  id: string;
  code: string;
  name: string;
  price_monthly: number;
  price_yearly: number;
  currency: string;
  features_json: unknown;
}

interface PlanFormProps {
  plan: Plan | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PlansPage() {
  const [plans, setPlans]             = useState<Plan[]>([]);
  const [loading, setLoading]         = useState(true);
  const [showForm, setShowForm]       = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);

  const fetchPlans = () => {
    setLoading(true);
    adminApi
      .get("/billing/plans")
      .then((res) => setPlans(Array.isArray(res.data) ? res.data : []))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPlans(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this plan?")) return;
    try {
      await adminApi.delete(`/billing/plans/${id}`);
      toast.success("Plan deleted");
      fetchPlans();
    } catch (err: unknown) {
      toast.error(axios.isAxiosError(err) ? err.message : "Failed to delete plan");
    }
  };

  const openCreate = () => { setEditingPlan(null); setShowForm(true); };
  const closeForm  = () => { setShowForm(false); setEditingPlan(null); };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {loading ? "Loading…" : `${plans.length} plan${plans.length !== 1 ? "s" : ""}`}
        </p>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus size={15} /> New Plan
        </button>
      </div>

      {/* Inline form */}
      {showForm && (
        <PlanForm
          plan={editingPlan}
          onSuccess={() => { closeForm(); fetchPlans(); }}
          onCancel={closeForm}
        />
      )}

      {/* States */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />)}
        </div>
      ) : plans.length === 0 ? (
        /* ── Empty state ───────────────────────────── */
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white py-20 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
            <CreditCard size={28} className="text-indigo-400" />
          </div>
          <p className="text-base font-semibold text-slate-700">No subscription plans yet</p>
          <p className="mt-1 max-w-xs text-sm text-slate-400">
            Create your first plan to start offering subscriptions to users.
          </p>
          <button
            onClick={openCreate}
            className="mt-6 flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Sparkles size={14} /> Create First Plan
          </button>
        </div>
      ) : (
        /* ── Table ─────────────────────────────────── */
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Code</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Name</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Monthly</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Yearly</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((plan) => (
                <tr key={plan.id} className="border-b last:border-0 transition hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600">
                      {plan.code}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{plan.name}</td>
                  <td className="px-4 py-3 text-slate-600">{plan.currency} {plan.price_monthly}</td>
                  <td className="px-4 py-3 text-slate-600">{plan.currency} {plan.price_yearly}</td>
                  <td className="space-x-2 px-4 py-3 text-right">
                    <button
                      onClick={() => { setEditingPlan(plan); setShowForm(true); }}
                      className="rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── Plan create / edit form ───────────────────── */
function PlanForm({ plan, onSuccess, onCancel }: PlanFormProps) {
  const [form, setForm] = useState({
    code:          plan?.code          ?? "",
    name:          plan?.name          ?? "",
    price_monthly: String(plan?.price_monthly ?? ""),
    price_yearly:  String(plan?.price_yearly  ?? ""),
    currency:      plan?.currency      ?? "USD",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price_monthly: Number(form.price_monthly),
      price_yearly:  Number(form.price_yearly),
    };
    try {
      if (plan?.id) {
        await adminApi.patch(`/billing/plans/${plan.id}`, payload);
        toast.success("Plan updated");
      } else {
        await adminApi.post("/billing/plans", payload);
        toast.success("Plan created");
      }
      onSuccess();
    } catch (err: unknown) {
      toast.error(axios.isAxiosError(err) ? err.message : "Failed to save plan");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-5"
    >
      <h3 className="mb-4 text-sm font-semibold text-slate-700">
        {plan ? "Edit Plan" : "Create New Plan"}
      </h3>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {[
          { key: "code",  label: "Code",  placeholder: "e.g. STARTER" },
          { key: "name",  label: "Name",  placeholder: "e.g. Starter" },
          { key: "price_monthly", label: "Monthly Price", placeholder: "9.99", type: "number" },
          { key: "price_yearly",  label: "Yearly Price",  placeholder: "99.00", type: "number" },
        ].map((f) => (
          <div key={f.key}>
            <label className="mb-1 block text-xs font-medium text-slate-600">{f.label}</label>
            <input
              type={f.type ?? "text"}
              placeholder={f.placeholder}
              value={form[f.key as keyof typeof form]}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:outline-none"
              required
            />
          </div>
        ))}
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600">Currency</label>
          <select
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none"
          >
            <option>USD</option>
            <option>EUR</option>
            <option>GBP</option>
            <option>GHS</option>
            <option>NGN</option>
            <option>KES</option>
          </select>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : plan ? "Update Plan" : "Create Plan"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
