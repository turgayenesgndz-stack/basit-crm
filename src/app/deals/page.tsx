"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { DbBanner } from "@/components/DbBanner";
import { Modal } from "@/components/Modal";
import {
  DEAL_STAGE_META,
  DealStage,
  formatCurrency,
  formatDate,
} from "@/lib/format";

interface DealRow {
  id: number;
  customerId: number;
  customerName: string;
  customerCompany: string | null;
  title: string;
  value: number;
  stage: DealStage;
  expectedCloseDate: string | null;
}

interface SimpleCustomer {
  id: number;
  fullName: string;
  company: string | null;
}

const stageOrder: DealStage[] = ["lead", "qualified", "proposal", "won", "lost"];

export default function DealsPage() {
  const [deals, setDeals] = useState<DealRow[]>([]);
  const [customers, setCustomers] = useState<SimpleCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [stage, setStage] = useState<DealStage>("lead");
  const [expectedCloseDate, setExpectedCloseDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dealsRes, customersRes] = await Promise.all([
        fetch("/api/deals", { cache: "no-store" }),
        fetch("/api/customers", { cache: "no-store" }),
      ]);
      const dealsJson = await dealsRes.json();
      const customersJson = await customersRes.json();

      if (!dealsRes.ok) {
        setError(dealsJson.error ?? "Fırsatlar yüklenemedi.");
        return;
      }
      setDeals(dealsJson.deals);
      if (customersRes.ok) {
        setCustomers(customersJson.customers);
      }
    } catch {
      setError("Sunucuya ulaşılamadı.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStageChange = async (dealId: number, newStage: DealStage) => {
    const res = await fetch(`/api/deals/${dealId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: newStage }),
    });
    if (res.ok) loadData();
  };

  const handleDelete = async (deal: DealRow) => {
    if (!window.confirm(`"${deal.title}" fırsatını silmek istiyor musunuz?`)) {
      return;
    }
    const res = await fetch(`/api/deals/${deal.id}`, { method: "DELETE" });
    if (res.ok) loadData();
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const res = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: Number(customerId),
          title,
          value: Number(value || 0),
          stage,
          expectedCloseDate: expectedCloseDate || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error ?? "Fırsat eklenemedi.");
        return;
      }
      setModalOpen(false);
      setTitle("");
      setValue("");
      setCustomerId("");
      setExpectedCloseDate("");
      setStage("lead");
      await loadData();
    } catch {
      setFormError("Sunucuya ulaşılamadı.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Satış Süreci</h1>
          <p className="text-sm text-slate-500 mt-1">
            Fırsatları aşamalara göre takip edin ve hızlıca ilerletin.
          </p>
        </div>
        <button
          onClick={() => {
            setFormError(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Yeni Fırsat
        </button>
      </div>

      {error && <DbBanner message={error} />}

      {loading ? (
        <p className="text-sm text-slate-500">Satış süreci yükleniyor...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {stageOrder.map((stageKey) => {
            const meta = DEAL_STAGE_META[stageKey];
            const columnDeals = deals.filter((d) => d.stage === stageKey);
            const columnTotal = columnDeals.reduce((sum, d) => sum + d.value, 0);

            return (
              <div
                key={stageKey}
                className={`bg-slate-100/80 rounded-2xl border border-slate-200 border-t-4 ${meta.columnClass} p-3 space-y-3 min-h-[200px]`}
              >
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      {meta.label}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {formatCurrency(columnTotal)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                    {columnDeals.length}
                  </span>
                </div>

                {columnDeals.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    Kayıt yok
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {columnDeals.map((deal) => (
                      <article
                        key={deal.id}
                        className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 leading-snug">
                            {deal.title}
                          </h3>
                          <button
                            onClick={() => handleDelete(deal)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                            aria-label="Fırsatı sil"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div>
                          <Link
                            href={`/customers/${deal.customerId}`}
                            className="text-xs font-medium text-indigo-600 hover:underline"
                          >
                            {deal.customerName}
                          </Link>
                          {deal.customerCompany && (
                            <p className="text-xs text-slate-500">
                              {deal.customerCompany}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-900">
                            {formatCurrency(deal.value)}
                          </span>
                          {deal.expectedCloseDate && (
                            <span className="text-slate-500">
                              {formatDate(deal.expectedCloseDate)}
                            </span>
                          )}
                        </div>

                        <select
                          value={deal.stage}
                          onChange={(e) =>
                            handleStageChange(deal.id, e.target.value as DealStage)
                          }
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {stageOrder.map((opt) => (
                            <option key={opt} value={opt}>
                              Aşama: {DEAL_STAGE_META[opt].label}
                            </option>
                          ))}
                        </select>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Yeni Satış Fırsatı"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-sm text-rose-700">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Müşteri *
            </label>
            <select
              required
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
            >
              <option value="">Müşteri seçin</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName}
                  {c.company ? ` (${c.company})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Fırsat Başlığı *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn: Yıllık Bakım Sözleşmesi"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tutar (TL) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="50000"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Aşama
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as DealStage)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
              >
                {stageOrder.map((opt) => (
                  <option key={opt} value={opt}>
                    {DEAL_STAGE_META[opt].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tahmini Kapanış Tarihi
            </label>
            <input
              type="date"
              value={expectedCloseDate}
              onChange={(e) => setExpectedCloseDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Ekleniyor..." : "Fırsatı Ekle"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
