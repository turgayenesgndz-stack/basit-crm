"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Circle,
  Mail,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import { DbBanner } from "@/components/DbBanner";
import {
  ActivityTypeBadge,
  CustomerStatusBadge,
  DealStageBadge,
} from "@/components/StatusBadge";
import {
  ACTIVITY_TYPE_META,
  ActivityType,
  CUSTOMER_STATUS_META,
  CustomerStatus,
  DEAL_STAGE_META,
  DealStage,
  formatCurrency,
  formatDate,
  formatDateTime,
  getInitials,
} from "@/lib/format";

interface CustomerDetail {
  customer: {
    id: number;
    fullName: string;
    company: string | null;
    email: string;
    phone: string | null;
    status: CustomerStatus;
    source: string | null;
    notes: string | null;
    createdAt: string;
  };
  deals: Array<{
    id: number;
    title: string;
    value: number;
    stage: DealStage;
    expectedCloseDate: string | null;
  }>;
  activities: Array<{
    id: number;
    type: ActivityType;
    description: string;
    createdAt: string;
  }>;
  tasks: Array<{
    id: number;
    title: string;
    dueDate: string | null;
    completed: boolean;
  }>;
}

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [data, setData] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activityType, setActivityType] = useState<ActivityType>("note");
  const [activityText, setActivityText] = useState("");
  const [dealTitle, setDealTitle] = useState("");
  const [dealValue, setDealValue] = useState("");
  const [dealStage, setDealStage] = useState<DealStage>("lead");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/customers/${id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Müşteri detayı yüklenemedi.");
        return;
      }
      setData(json);
    } catch {
      setError("Sunucuya ulaşılamadı.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleStatusChange = async (status: CustomerStatus) => {
    const res = await fetch(`/api/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) loadDetail();
  };

  const handleDeleteCustomer = async () => {
    if (!data) return;
    if (
      !window.confirm(
        `"${data.customer.fullName}" müşterisini kalıcı olarak silmek istiyor musunuz?`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/customers/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/customers");
  };

  const handleAddActivity = async (e: FormEvent) => {
    e.preventDefault();
    if (!activityText.trim()) return;
    const res = await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: Number(id),
        type: activityType,
        description: activityText,
      }),
    });
    if (res.ok) {
      setActivityText("");
      loadDetail();
    }
  };

  const handleDeleteActivity = async (activityId: number) => {
    const res = await fetch(`/api/activities/${activityId}`, {
      method: "DELETE",
    });
    if (res.ok) loadDetail();
  };

  const handleAddDeal = async (e: FormEvent) => {
    e.preventDefault();
    if (!dealTitle.trim()) return;
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: Number(id),
        title: dealTitle,
        value: Number(dealValue || 0),
        stage: dealStage,
      }),
    });
    if (res.ok) {
      setDealTitle("");
      setDealValue("");
      loadDetail();
    }
  };

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: Number(id),
        title: taskTitle,
        dueDate: taskDueDate || null,
      }),
    });
    if (res.ok) {
      setTaskTitle("");
      setTaskDueDate("");
      loadDetail();
    }
  };

  const handleToggleTask = async (taskId: number, completed: boolean) => {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !completed }),
    });
    if (res.ok) loadDetail();
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Müşteri bilgileri yükleniyor...</p>;
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Müşterilere Dön
        </Link>
        <DbBanner message={error ?? "Müşteri bulunamadı."} />
      </div>
    );
  }

  const { customer, deals, activities, tasks } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/customers"
            className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            aria-label="Müşterilere dön"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="h-12 w-12 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0">
            {getInitials(customer.fullName)}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-slate-900">
                {customer.fullName}
              </h1>
              <CustomerStatusBadge status={customer.status} />
            </div>
            <p className="text-sm text-slate-500">
              {customer.company ?? "Bireysel"} · Kayıt:{" "}
              {formatDate(customer.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={customer.status}
            onChange={(e) => handleStatusChange(e.target.value as CustomerStatus)}
            className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {(Object.keys(CUSTOMER_STATUS_META) as CustomerStatus[]).map(
              (status) => (
                <option key={status} value={status}>
                  {CUSTOMER_STATUS_META[status].label}
                </option>
              )
            )}
          </select>
          <button
            onClick={handleDeleteCustomer}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 text-sm font-medium cursor-pointer"
          >
            <Trash2 className="h-4 w-4" /> Sil
          </button>
        </div>
      </div>

      {/* İletişim Kartı */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <Mail className="h-5 w-5 text-indigo-500 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs text-slate-500">E-posta</p>
            <p className="text-sm font-medium text-slate-900 truncate">
              {customer.email}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <Phone className="h-5 w-5 text-indigo-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-500">Telefon</p>
            <p className="text-sm font-medium text-slate-900">
              {customer.phone ?? "-"}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
          <Building2 className="h-5 w-5 text-indigo-500 shrink-0" />
          <div>
            <p className="text-xs text-slate-500">Kaynak</p>
            <p className="text-sm font-medium text-slate-900">
              {customer.source ?? "-"}
            </p>
          </div>
        </div>
      </div>

      {customer.notes && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="text-sm font-semibold text-slate-900 mb-1.5">
            Genel Notlar
          </h2>
          <p className="text-sm text-slate-600 whitespace-pre-wrap">
            {customer.notes}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Görüşme ve Aktivite Kayıtları */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-slate-900">
            Görüşmeler ve Notlar ({activities.length})
          </h2>

          <form onSubmit={handleAddActivity} className="space-y-3">
            <div className="flex gap-2">
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value as ActivityType)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
              >
                {(Object.keys(ACTIVITY_TYPE_META) as ActivityType[]).map(
                  (type) => (
                    <option key={type} value={type}>
                      {ACTIVITY_TYPE_META[type].label}
                    </option>
                  )
                )}
              </select>
              <input
                type="text"
                value={activityText}
                onChange={(e) => setActivityText(e.target.value)}
                placeholder="Görüşme notu ekle..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
                aria-label="Not ekle"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          {activities.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              Henüz aktivite eklenmemiş.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activities.map((activity) => (
                <li
                  key={activity.id}
                  className="py-3 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <ActivityTypeBadge type={activity.type} />
                      <span className="text-xs text-slate-400">
                        {formatDateTime(activity.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">
                      {activity.description}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteActivity(activity.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Aktiviteyi sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          {/* Satış Fırsatları */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-slate-900">
              Satış Fırsatları ({deals.length})
            </h2>
            <form onSubmit={handleAddDeal} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={dealTitle}
                onChange={(e) => setDealTitle(e.target.value)}
                placeholder="Fırsat başlığı"
                className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input
                type="number"
                min="0"
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                placeholder="Tutar (TL)"
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <select
                value={dealStage}
                onChange={(e) => setDealStage(e.target.value as DealStage)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
              >
                {(Object.keys(DEAL_STAGE_META) as DealStage[]).map((stage) => (
                  <option key={stage} value={stage}>
                    {DEAL_STAGE_META[stage].label}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 cursor-pointer"
              >
                Ekle
              </button>
            </form>
            {deals.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-2">
                Bu müşteriye ait fırsat yok.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {deals.map((deal) => (
                  <li
                    key={deal.id}
                    className="py-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {deal.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatCurrency(deal.value)}
                      </p>
                    </div>
                    <DealStageBadge stage={deal.stage} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Takip Görevleri */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-slate-900">
              Takip Görevleri ({tasks.length})
            </h2>
            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Görev ekle..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <input
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 cursor-pointer"
              >
                Ekle
              </button>
            </form>
            {tasks.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-2">
                Görev bulunmuyor.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {tasks.map((task) => (
                  <li
                    key={task.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <button
                      onClick={() => handleToggleTask(task.id, task.completed)}
                      className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className={`text-sm ${
                          task.completed
                            ? "line-through text-slate-400"
                            : "text-slate-800"
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                    <span className="text-xs text-slate-400 shrink-0">
                      {formatDate(task.dueDate)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
