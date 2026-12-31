import { z } from "zod";

export const customerStatuses = [
  "new",
  "contacted",
  "proposal",
  "won",
  "lost",
] as const;

export const dealStages = [
  "lead",
  "qualified",
  "proposal",
  "won",
  "lost",
] as const;

export const activityTypes = ["note", "call", "email", "meeting"] as const;

export const customerCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Ad soyad en az 2 karakter olmalıdır.").max(120),
  company: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email("Geçerli bir e-posta adresi girin.").max(160),
  phone: z.string().trim().max(40).optional().nullable(),
  status: z.enum(customerStatuses).default("new"),
  source: z.string().trim().max(80).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const customerUpdateSchema = customerCreateSchema.partial();

export const dealCreateSchema = z.object({
  customerId: z.coerce.number().int().positive("Geçerli bir müşteri seçin."),
  title: z.string().trim().min(2, "Fırsat başlığı en az 2 karakter olmalıdır.").max(140),
  value: z.coerce
    .number()
    .int("Tutar tam sayı olmalıdır.")
    .min(0, "Tutar negatif olamaz.")
    .max(1_000_000_000),
  stage: z.enum(dealStages).default("lead"),
  expectedCloseDate: z.string().trim().max(20).optional().nullable(),
});

export const dealUpdateSchema = dealCreateSchema.partial();

export const activityCreateSchema = z.object({
  customerId: z.coerce.number().int().positive("Geçerli bir müşteri seçin."),
  type: z.enum(activityTypes).default("note"),
  description: z.string().trim().min(2, "Aktivite notu en az 2 karakter olmalıdır.").max(2000),
});

export const taskCreateSchema = z.object({
  customerId: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().trim().min(2, "Görev başlığı en az 2 karakter olmalıdır.").max(200),
  dueDate: z.string().trim().max(20).optional().nullable(),
  completed: z.boolean().default(false),
});

export const taskUpdateSchema = taskCreateSchema.partial();

export function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    return null;
  }
  return num;
}

export function emptyToNull(value: string | null | undefined): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
