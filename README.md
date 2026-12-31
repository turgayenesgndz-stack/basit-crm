# Basit CRM

Tahtadaki gereksinimlere göre hazırlanmış, sade ve tam kapsamlı bir **Müşteri İlişkileri Yönetimi (CRM)** uygulamasıdır.

## Kullanılan Teknolojiler

| Katman | Teknoloji | Görevi |
| --- | --- | --- |
| Arayüz & API | **Next.js 15** (App Router, TypeScript, Tailwind CSS) | Frontend sayfaları ve REST API uçları |
| Yayınlama | **Vercel** | Otomatik production ve preview deploy |
| Veritabanı | **PostgreSQL** (`pg` + **Drizzle ORM**) | İlişkisel müşteri, fırsat, aktivite ve görev verileri |
| Bulut DB | **Neon** | Serverless PostgreSQL barındırma |
| Otomasyon | **GitHub Actions** | Lint, tip kontrolü, birim test, build ve Neon şema güncelleme |

---

## Uygulama Özellikleri

- **Genel Bakış (`/`)**: Toplam müşteri, aktif fırsat sayısı/tutarı, kazanılan satış, açık görev sayısı, müşteri durum dağılımı, yaklaşan görevler ve son aktiviteler.
- **Müşteriler (`/customers`)**: Arama, duruma göre filtreleme, yeni müşteri ekleme, düzenleme ve silme (CRUD).
- **Müşteri Detayı (`/customers/[id]`)**: Durum güncelleme, görüşme/not kayıtları ekleme (Not, Telefon, E-posta, Toplantı), müşteriye özel fırsat ve görev ekleme.
- **Satış Süreci (`/deals`)**: Aşamalı Kanban görünümü (Aday, Görüşülüyor, Teklif, Kazanıldı, Kaybedildi), fırsat ekleme, aşama değiştirme ve silme.
- **Görevler (`/tasks`)**: Açık/tamamlanan filtresi, görev ekleme, tamamlama ve silme.
- **Sağlık Kontrolü (`/api/health`)**: Veritabanı bağlantısını kontrol eden API ucu.

---

## Adım Adım Kurulum Rehberi

### 1. Neon PostgreSQL Veritabanını Oluştur
1. [neon.tech](https://neon.tech) adresine girip ücretsiz hesap aç.
2. **New Project** diyerek yeni bir PostgreSQL projesi oluştur.
3. Dashboard üzerindeki **Connection string** değerini kopyala (`postgresql://...?sslmode=require`).

### 2. Projeyi Bilgisayarda Kur ve Çalıştır
Terminalde `basit-crm` klasörüne gir:

```powershell
cd basit-crm
npm install
```

`.env.example` dosyasını `.env` olarak kopyala ve kopyaladığın Neon bağlantı adresini yapıştır:

```powershell
Copy-Item .env.example .env
```

`.env` dosyası şöyle görünmeli:

```env
DATABASE_URL="postgresql://neondb_owner:SIFRE@ep-ornek.eu-central-1.aws.neon.tech/neondb?sslmode=require"
```

Tabloları oluştur ve örnek verileri ekle:

```powershell
npm run db:push
npm run db:seed
```

> İpucu: `npm run db:push` yerine istersen `src/db/schema.sql` dosyasının içeriğini doğrudan Neon'daki **SQL Editor**'e yapıştırıp çalıştırarak da tabloları oluşturabilirsin.

Uygulamayı yerelde başlat:

```powershell
npm run dev
```

Tarayıcıdan `http://localhost:3000` adresini aç.

---

### 3. Doğrulama Komutları
```powershell
npm run lint       # ESLint kod kontrolü
npm run typecheck  # TypeScript tip kontrolü
npm test           # Birim testler (Vitest)
npm run build      # Production build testi
```

---

### 4. GitHub'a Yükle ve GitHub Actions'ı Gör
`basit-crm` klasörünün içinde Git deposu başlatıp GitHub'daki boş bir repoya gönder:

```powershell
git init
git add .
git commit -m "Basit CRM ilk kurulum"
git branch -M main
git remote add origin https://github.com/KULLANICI_ADIN/REPO_ADIN.git
git push -u origin main
```

Push sonrası GitHub reposundaki **Actions** sekmesinde **CI Kontrolü** iş akışı otomatik çalışır (`lint`, `typecheck`, `test` ve `build` adımları).

> İsteğe bağlı: GitHub reposunda **Settings → Secrets and variables → Actions → New repository secret** kısmına `DATABASE_URL` secret'ını eklersen, **Veritabanı Şemasını Güncelle (Neon)** iş akışını **Actions** sekmesinden tek tıkla çalıştırabilirsin.

---

### 5. Vercel'e Yayınla (Deploy)
1. [vercel.com](https://vercel.com) adresine GitHub hesabınla giriş yap.
2. **Add New → Project** seç ve GitHub'daki `basit-crm` reposunu içe aktar.
3. **Environment Variables** bölümüne şu değişkeni ekle:
   - Name: `DATABASE_URL`
   - Value: Neon'dan kopyaladığın bağlantı adresi
4. **Deploy** butonuna tıkla.
5. Yayınlandıktan sonra `https://PROJE-ADIN.vercel.app/api/health` adresine girerek `"ok": true, "database": "connected"` yanıtını doğrula.

---

## Proje Dosya Yapısı

```text
basit-crm/
├── .github/workflows/
│   ├── ci.yml                # Otomatik lint, typecheck, test ve build
│   └── db-migrate.yml        # Manuel Neon şema güncelleme
├── src/
│   ├── app/
│   │   ├── api/              # REST API uçları (health, dashboard, customers, deals, activities, tasks)
│   │   ├── customers/        # Müşteri listesi ve detay sayfası
│   │   ├── deals/            # Satış süreci (Kanban)
│   │   ├── tasks/            # Görevler
│   │   ├── layout.tsx
│   │   └── page.tsx          # Genel bakış (Dashboard)
│   ├── components/           # Menü, modal, rozet ve uyarı bileşenleri
│   ├── db/
│   │   ├── index.ts          # PostgreSQL bağlantı havuzu (lazy init)
│   │   ├── schema.ts         # Drizzle tabloları
│   │   ├── schema.sql        # Neon SQL Editor için hazır SQL
│   │   └── seed.ts           # Örnek veriler
│   └── lib/
│       ├── format.ts         # Türkçe etiket, tarih ve para formatlayıcılar
│       ├── validators.ts     # Zod doğrulama şemaları
│       └── validators.test.ts
├── drizzle.config.ts
├── vercel.json
└── .env.example
```
