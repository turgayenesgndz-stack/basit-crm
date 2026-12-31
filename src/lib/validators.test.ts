import { describe, expect, it } from "vitest";
import {
  customerCreateSchema,
  dealCreateSchema,
  emptyToNull,
  parseId,
  taskCreateSchema,
} from "./validators";
import { formatCurrency, getInitials } from "./format";

describe("CRM doğrulama şemaları", () => {
  it("geçerli müşteri verisini kabul eder", () => {
    const result = customerCreateSchema.safeParse({
      fullName: "Ahmet Yılmaz",
      company: "Yılmaz Teknoloji",
      email: "ahmet@yilmaz.com",
      phone: "0532 100 20 30",
      status: "new",
    });
    expect(result.success).toBe(true);
  });

  it("geçersiz e-posta adresini reddeder", () => {
    const result = customerCreateSchema.safeParse({
      fullName: "Test Kullanıcı",
      email: "gecersiz-eposta",
    });
    expect(result.success).toBe(false);
  });

  it("negatif fırsat tutarını reddeder", () => {
    const result = dealCreateSchema.safeParse({
      customerId: 1,
      title: "Kurulum",
      value: -500,
      stage: "lead",
    });
    expect(result.success).toBe(false);
  });

  it("kısa görev başlığını reddeder", () => {
    const result = taskCreateSchema.safeParse({
      title: "A",
    });
    expect(result.success).toBe(false);
  });
});

describe("yardımcı fonksiyonlar", () => {
  it("parseId sadece pozitif tam sayıları kabul eder", () => {
    expect(parseId("12")).toBe(12);
    expect(parseId("0")).toBeNull();
    expect(parseId("-5")).toBeNull();
    expect(parseId("abc")).toBeNull();
    expect(parseId("1.5")).toBeNull();
  });

  it("emptyToNull boş metinleri null döndürür", () => {
    expect(emptyToNull("   ")).toBeNull();
    expect(emptyToNull("")).toBeNull();
    expect(emptyToNull(undefined)).toBeNull();
    expect(emptyToNull("  Merhaba ")).toBe("Merhaba");
  });

  it("getInitials ad soyaddan baş harfleri üretir", () => {
    expect(getInitials("Ahmet Yılmaz")).toBe("AY");
    expect(getInitials("Elif")).toBe("E");
  });

  it("formatCurrency TL formatı döndürür", () => {
    const formatted = formatCurrency(145000);
    expect(formatted).toContain("145.000");
  });
});
