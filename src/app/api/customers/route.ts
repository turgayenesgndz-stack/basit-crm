import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { customers } from "@/db/schema";
import {
  customerCreateSchema,
  customerStatuses,
  emptyToNull,
} from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() ?? "";
    const status = searchParams.get("status")?.trim() ?? "";

    const conditions = [];
    if (q.length > 0) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          ilike(customers.fullName, pattern),
          ilike(customers.company, pattern),
          ilike(customers.email, pattern),
          ilike(customers.phone, pattern)
        )
      );
    }

    if (
      status.length > 0 &&
      (customerStatuses as readonly string[]).includes(status)
    ) {
      conditions.push(
        eq(customers.status, status as (typeof customerStatuses)[number])
      );
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(customers)
            .where(and(...conditions))
            .orderBy(desc(customers.createdAt))
        : await db.select().from(customers).orderBy(desc(customers.createdAt));

    return NextResponse.json({ customers: rows });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = customerCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Geçersiz müşteri verisi.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(customers)
      .values({
        fullName: parsed.data.fullName,
        company: emptyToNull(parsed.data.company),
        email: parsed.data.email,
        phone: emptyToNull(parsed.data.phone),
        status: parsed.data.status,
        source: emptyToNull(parsed.data.source),
        notes: emptyToNull(parsed.data.notes),
      })
      .returning();

    return NextResponse.json({ customer: created }, { status: 201 });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
