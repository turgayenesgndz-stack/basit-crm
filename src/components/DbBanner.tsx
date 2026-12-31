import { AlertCircle } from "lucide-react";

export function DbBanner({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1.5 text-sm">
          <p className="font-semibold">Veritabanı bağlantısı bekleniyor</p>
          <p className="text-amber-800">{message}</p>
          <p className="text-xs text-amber-700">
            Kurulum: <code className="bg-amber-100 px-1.5 py-0.5 rounded">.env</code>{" "}
            dosyasına Neon PostgreSQL bağlantı adresini{" "}
            <code className="bg-amber-100 px-1.5 py-0.5 rounded">DATABASE_URL</code>{" "}
            olarak ekleyin, ardından{" "}
            <code className="bg-amber-100 px-1.5 py-0.5 rounded">npm run db:push</code>{" "}
            ve isteğe bağlı{" "}
            <code className="bg-amber-100 px-1.5 py-0.5 rounded">npm run db:seed</code>{" "}
            çalıştırın.
          </p>
        </div>
      </div>
    </div>
  );
}
