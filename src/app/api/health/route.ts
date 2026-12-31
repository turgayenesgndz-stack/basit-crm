import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        database: "not_configured",
        message: "DATABASE_URL tanımlı değil.",
      },
      { status: 503 }
    );
  }

  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return NextResponse.json({
      ok: true,
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check hatası:", error);
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        message: "Veritabanına bağlanılamadı.",
      },
      { status: 500 }
    );
  }
}
