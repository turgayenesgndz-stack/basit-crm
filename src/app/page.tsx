"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  CheckSquare,
  TrendingUp,
  Users,
} from "lucide-react";
import { DbBanner } from "@/components/DbBanner";
import {
  ActivityTypeBadge,
  CustomerStatusBadge,
} from "@/components/StatusBadge";
import {
  ActivityType,
  CUSTOMER_STATUS_META,
  CustomerStatus,
  formatCurrency,
  formatDate,
  formatDateTime,
  getInitials,
} from "@/lib/format";

interface DashboardData {
  summary: {
    totalCustomers: number;
    activeDealsCount: number;
    activePipelineValue: number;
    wonValue: number;
    wonDealsCount: number;
    openTasksCount: number;
  };
  statusCounts: Record<CustomerStatus, number>;
  recentCustomers: Array<{
    id: number;
    fullName: string;
    company: string | null;
    email: string;
    status: CustomerStatus;
    createdAt: string;
  }>;
  upcomingTasks: Array<{
    id: number;
    title: string;
    dueDate: string | null;
    completed: boolean;
    customerId: number | null;
    customerName: string | null;
  }>;
  recentActivities: Array<{
    id: number;
    type: ActivityType;
    description: string;
    createdAt: string;
    customerId: number;
    customerName: string;
  }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Veriler yüklenemedi.");
        return;
      }
      setData(json);
    } catch {
      setError("Sunucuya ulaşılamadı.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totalCustomers = data?.summary.totalCustomers ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Genel Bakış</h1>
          <p className="text-sm text-slate-500 mt-1">
            Müşteriler, aktif fırsatlar ve takip görevlerinizin özeti.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/customers"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            <Users className="h-4 w-4" />
            Müşterilere Git
          </Link>
        </div>
      </div>

      {error && <DbBanner message={error} />}

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Toplam Müşteri"
          value={loading ? "..." : String(data?.summary.totalCustomers ?? 0)}
          sub="Kayıtlı tüm kişiler"
          icon={Users}
          iconBg="bg-sky-50 text-sky-600"
        />
        <StatCard
          label="Aktif Fırsatlar"
          value={loading ? "..." : String(data?.summary.activeDealsCount ?? 0)}
          sub={
            loading
              ? "..."
              : `Toplam ${formatCurrency(data?.summary.activePipelineValue ?? 0)}`
          }
          icon={Briefcase}
          iconBg="bg-violet-50 text-violet-600"
        />
        <StatCard
          label="Kazanılan Satış"
          value={loading ? "..." : formatCurrency(data?.summary.wonValue ?? 0)}
          sub={
            loading
              ? "..."
              : `${data?.summary.wonDealsCount ?? 0} tamamlanan anlaşma`
          }
          icon={TrendingUp}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="Açık Görevler"
          value={loading ? "..." : String(data?.summary.openTasksCount ?? 0)}
          sub="Takip bekleyen işler"
          icon={CheckSquare}
          iconBg="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Durum Dağılımı ve Yaklaşan Görevler */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4">
            Müşteri Durum Dağılımı
          </h2>
          <div className="space-y-4">
            {(Object.keys(CUSTOMER_STATUS_META) as CustomerStatus[]).map(
              (status) => {
                const count = data?.statusCounts[status] ?? 0;
                const percent =
                  totalCustomers > 0
                    ? Math.round((count / totalCustomers) * 100)
                    : 0;
                const meta = CUSTOMER_STATUS_META[status];
                return (
                  <div key={status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 font-medium">
                        {meta.label}
                      </span>
                      <span className="text-slate-500">
                        {count} kişi (%{percent})
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${meta.barClass}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </section>

        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Yaklaşan Görevler</h2>
            <Link
              href="/tasks"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1"
            >
              Tümünü Gör <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Yükleniyor...</p>
          ) : !data || data.upcomingTasks.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Açık görev bulunmuyor.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.upcomingTasks.map((task) => (
                <li
                  key={task.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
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
                      <span className="text-xs text-slate-400">
                        Genel görev
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full shrink-0">
                    {formatDate(task.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Son Müşteriler ve Son Aktiviteler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Son Eklenen Müşteriler</h2>
            <Link
              href="/customers"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center gap-1"
            >
              Tümü <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="text-sm text-slate-500">Yükleniyor...</p>
          ) : !data || data.recentCustomers.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Henüz müşteri eklenmemiş.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.recentCustomers.map((customer) => (
                <li key={customer.id}>
                  <Link
                    href={`/customers/${customer.id}`}
                    className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-9 w-9 rounded-full bg-indigo-50 text-indigo-700 font-semibold text-xs flex items-center justify-center shrink-0">
                        {getInitials(customer.fullName)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">
                          {customer.fullName}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {customer.company ?? customer.email}
                        </p>
                      </div>
                    </div>
                    <CustomerStatusBadge status={customer.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900 mb-4">Son Aktiviteler</h2>
          {loading ? (
            <p className="text-sm text-slate-500">Yükleniyor...</p>
          ) : !data || data.recentActivities.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Henüz görüşme veya not kaydı yok.
            </p>
          ) : (
            <ul className="space-y-4">
              {data.recentActivities.map((activity) => (
                <li key={activity.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <ActivityTypeBadge type={activity.type} />
                      <Link
                        href={`/customers/${activity.customerId}`}
                        className="text-sm font-medium text-slate-900 hover:text-indigo-600 truncate"
                      >
                        {activity.customerName}
                      </Link>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">
                      {formatDateTime(activity.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 pl-0.5">
                    {activity.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  iconBg,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{sub}</p>
    </div>
  );
}
