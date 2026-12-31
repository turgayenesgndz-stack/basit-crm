"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { DbBanner } from "@/components/DbBanner";
import { formatDate } from "@/lib/format";

interface TaskRow {
  id: number;
  customerId: number | null;
  customerName: string | null;
  title: string;
  dueDate: string | null;
  completed: boolean;
}

interface SimpleCustomer {
  id: number;
  fullName: string;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [customers, setCustomers] = useState<SimpleCustomer[]>([]);
  const [filter, setFilter] = useState<"all" | "open" | "completed">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tasksRes, customersRes] = await Promise.all([
        fetch(`/api/tasks?filter=${filter}`, { cache: "no-store" }),
        fetch("/api/customers", { cache: "no-store" }),
      ]);
      const tasksJson = await tasksRes.json();
      const customersJson = await customersRes.json();

      if (!tasksRes.ok) {
        setError(tasksJson.error ?? "Görevler yüklenemedi.");
        return;
      }
      setTasks(tasksJson.tasks);
      if (customersRes.ok) setCustomers(customersJson.customers);
    } catch {
      setError("Sunucuya ulaşılamadı.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          customerId: customerId ? Number(customerId) : null,
          dueDate: dueDate || null,
        }),
      });
      if (res.ok) {
        setTitle("");
        setCustomerId("");
        setDueDate("");
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (task: TaskRow) => {
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    });
    if (res.ok) loadData();
  };

  const handleDelete = async (taskId: number) => {
    const res = await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    if (res.ok) loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Görevler</h1>
        <p className="text-sm text-slate-500 mt-1">
          Müşteri aramaları, teklif takipleri ve hatırlatıcılarınızı yönetin.
        </p>
      </div>

      {error && <DbBanner message={error} />}

      {/* Yeni Görev Formu */}
      <form
        onSubmit={handleAdd}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Yeni görev yazın (örn: Teklif için müşteriyi ara)..."
          className="md:col-span-5 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className="md:col-span-3 px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
        >
          <option value="">Genel (Müşteri seçilmedi)</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.fullName}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="md:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-sm"
        />
        <button
          type="submit"
          disabled={saving}
          className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Ekle
        </button>
      </form>

      {/* Filtre Sekmeleri */}
      <div className="flex items-center gap-2">
        {(
          [
            { key: "all", label: "Tümü" },
            { key: "open", label: "Açık" },
            { key: "completed", label: "Tamamlanan" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              filter === tab.key
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Görev Listesi */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <p className="text-sm text-slate-500 p-8 text-center">
            Görevler yükleniyor...
          </p>
        ) : tasks.length === 0 ? (
          <p className="text-sm text-slate-500 p-8 text-center">
            Bu filtrede görev bulunmuyor.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => handleToggle(task)}
                    className="mt-0.5 cursor-pointer shrink-0"
                    aria-label={
                      task.completed
                        ? "Görevi tekrar aç"
                        : "Görevi tamamlandı işaretle"
                    }
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400 hover:text-indigo-600" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        task.completed
                          ? "line-through text-slate-400"
                          : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.customerName && task.customerId ? (
                      <Link
                        href={`/customers/${task.customerId}`}
                        className="text-xs text-indigo-600 hover:underline"
                      >
                        {task.customerName}
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400">Genel görev</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
                    {formatDate(task.dueDate)}
                  </span>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    aria-label="Görevi sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
