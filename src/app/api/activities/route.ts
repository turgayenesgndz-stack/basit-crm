import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { activities, customers } from "@/db/schema";
import { activityCreateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = activityCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz aktivite verisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [existingCustomer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, parsed.data.customerId));

    if (!existingCustomer) {
      return NextResponse.json({ error: "Müşteri bulunamadı." }, { status: 404 });
    }

    const [created] = await db
      .insert(activities)
      .values({
        customerId: parsed.data.customerId,
        type: parsed.data.type,
        description: parsed.data.description,
      })
      .returning();

    return NextResponse.json({ activity: created }, { status: 201 });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
