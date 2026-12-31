export const CUSTOMER_STATUS_META = {
  new: {
    label: "Yeni",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    barClass: "bg-sky-500",
  },
  contacted: {
    label: "Görüşülüyor",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    barClass: "bg-amber-500",
  },
  proposal: {
    label: "Teklif Verildi",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    barClass: "bg-violet-500",
  },
  won: {
    label: "Kazanıldı",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barClass: "bg-emerald-500",
  },
  lost: {
    label: "Kaybedildi",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    barClass: "bg-rose-500",
  },
} as const;

export const DEAL_STAGE_META = {
  lead: {
    label: "Aday",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    columnClass: "border-t-slate-400",
  },
  qualified: {
    label: "Görüşülüyor",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    columnClass: "border-t-sky-500",
  },
  proposal: {
    label: "Teklif",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
    columnClass: "border-t-violet-500",
  },
  won: {
    label: "Kazanıldı",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    columnClass: "border-t-emerald-500",
  },
  lost: {
    label: "Kaybedildi",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    columnClass: "border-t-rose-500",
  },
} as const;

export const ACTIVITY_TYPE_META = {
  note: {
    label: "Not",
    badgeClass: "bg-slate-100 text-slate-700",
  },
  call: {
    label: "Telefon",
    badgeClass: "bg-sky-100 text-sky-700",
  },
  email: {
    label: "E-posta",
    badgeClass: "bg-violet-100 text-violet-700",
  },
  meeting: {
    label: "Toplantı",
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
} as const;

export type CustomerStatus = keyof typeof CUSTOMER_STATUS_META;
export type DealStage = keyof typeof DEAL_STAGE_META;
export type ActivityType = keyof typeof ACTIVITY_TYPE_META;

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
