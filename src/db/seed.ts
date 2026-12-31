import "dotenv/config";
import { count } from "drizzle-orm";
import { getDb } from "./index";
import { activities, customers, deals, tasks } from "./schema";

async function seed() {
  const db = getDb();

  const [{ total }] = await db.select({ total: count() }).from(customers);
  if (total > 0) {
    console.log(`Veritabanında zaten ${total} müşteri var, seed atlandı.`);
    process.exit(0);
  }

  console.log("Örnek CRM verileri ekleniyor...");

  const insertedCustomers = await db
    .insert(customers)
    .values([
      {
        fullName: "Ahmet Yılmaz",
        company: "Yılmaz Teknoloji A.Ş.",
        email: "ahmet@yilmaztek.com",
        phone: "0532 100 20 30",
        status: "won",
        source: "Web Sitesi",
        notes: "Yıllık yazılım bakım anlaşması için olumlu görüşme yapıldı.",
      },
      {
        fullName: "Elif Kaya",
        company: "Kaya Lojistik",
        email: "elif.kaya@kayalojistik.com",
        phone: "0533 210 44 55",
        status: "proposal",
        source: "Referans",
        notes: "Depo takip paneli için teklif gönderildi, cuma günü dönüş bekleniyor.",
      },
      {
        fullName: "Mert Demir",
        company: "Demir Mimarlık",
        email: "mert@demirmimarlik.com",
        phone: "0542 321 77 88",
        status: "contacted",
        source: "LinkedIn",
        notes: "İlk demo toplantısı planlandı.",
      },
      {
        fullName: "Zeynep Arslan",
        company: "Arslan E-Ticaret",
        email: "zeynep@arslaneticaret.com",
        phone: "0555 412 66 99",
        status: "new",
        source: "Reklam",
        notes: "İletişim formundan ulaştı, entegrasyon detaylarını soruyor.",
      },
      {
        fullName: "Can Öztürk",
        company: "Öztürk Danışmanlık",
        email: "can@ozturkdanismanlik.com",
        phone: "0530 987 65 43",
        status: "lost",
        source: "Fuar",
        notes: "Bütçe nedeniyle bu çeyrekte ertelediler.",
      },
    ])
    .returning();

  const [ahmet, elif, mert, zeynep, can] = insertedCustomers;

  await db.insert(deals).values([
    {
      customerId: ahmet.id,
      title: "Kurumsal CRM Kurulumu",
      value: 145000,
      stage: "won",
      expectedCloseDate: "2026-12-15",
    },
    {
      customerId: elif.id,
      title: "Lojistik Yönetim Modülü",
      value: 210000,
      stage: "proposal",
      expectedCloseDate: "2027-01-12",
    },
    {
      customerId: mert.id,
      title: "Müşteri Takip Portalı",
      value: 85000,
      stage: "qualified",
      expectedCloseDate: "2027-01-25",
    },
    {
      customerId: zeynep.id,
      title: "E-Ticaret API Entegrasyonu",
      value: 60000,
      stage: "lead",
      expectedCloseDate: "2027-02-10",
    },
    {
      customerId: can.id,
      title: "Raporlama Danışmanlığı",
      value: 40000,
      stage: "lost",
      expectedCloseDate: "2026-12-20",
    },
  ]);

  await db.insert(activities).values([
    {
      customerId: ahmet.id,
      type: "meeting",
      description: "Sözleşme imzalandı ve kurulum takvimi paylaşıldı.",
    },
    {
      customerId: elif.id,
      type: "email",
      description: "Revize fiyat teklifi PDF olarak e-posta ile iletildi.",
    },
    {
      customerId: mert.id,
      type: "call",
      description: "15 dakikalık ihtiyaç analizi görüşmesi yapıldı.",
    },
    {
      customerId: zeynep.id,
      type: "note",
      description: "Yeni web formu kaydı oluşturuldu.",
    },
  ]);

  await db.insert(tasks).values([
    {
      customerId: elif.id,
      title: "Teklif hakkında Elif Kaya'yı ara",
      dueDate: "2027-01-03",
      completed: false,
    },
    {
      customerId: mert.id,
      title: "Demo sunum dosyasını hazırla",
      dueDate: "2027-01-05",
      completed: false,
    },
    {
      customerId: zeynep.id,
      title: "Entegrasyon dokümanını e-posta gönder",
      dueDate: "2027-01-02",
      completed: false,
    },
    {
      customerId: ahmet.id,
      title: "Hoş geldiniz e-postası gönder",
      dueDate: "2026-12-28",
      completed: true,
    },
  ]);

  console.log("Seed işlemi başarıyla tamamlandı.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed hatası:", err);
  process.exit(1);
});
