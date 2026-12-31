import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  pool?: Pool;
  db?: DbInstance;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getDb(): DbInstance {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString || connectionString.trim().length === 0) {
    throw new DatabaseNotConfiguredError();
  }

  if (!globalForDb.pool) {
    const isLocal =
      connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
    globalForDb.pool = new Pool({
      connectionString,
      max: 5,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }

  if (!globalForDb.db) {
    globalForDb.db = drizzle(globalForDb.pool, { schema });
  }

  return globalForDb.db;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "DATABASE_URL ortam değişkeni tanımlı değil. Neon PostgreSQL bağlantı adresini .env veya Vercel ortam değişkenlerine ekleyin."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export function getDbErrorMessage(error: unknown): {
  status: number;
  message: string;
  code: string;
} {
  if (error instanceof DatabaseNotConfiguredError) {
    return {
      status: 503,
      message: error.message,
      code: "DB_NOT_CONFIGURED",
    };
  }

  console.error("Veritabanı hatası:", error);
  return {
    status: 500,
    message:
      "Veritabanı işlemi sırasında bir hata oluştu. Bağlantı adresini ve tabloların oluşturulduğunu kontrol edin.",
    code: "DB_ERROR",
  };
}
