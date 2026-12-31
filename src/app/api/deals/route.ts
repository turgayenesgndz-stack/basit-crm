import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { customers, deals } from "@/db/schema";
import { dealCreateSchema, emptyToNull } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const rows = await db
      .select({
        id: deals.id,
        customerId: deals.customerId,
        customerName: customers.fullName,
        customerCompany: customers.company,
        title: deals.title,
        value: deals.value,
        stage: deals.stage,
        expectedCloseDate: deals.expectedCloseDate,
        createdAt: deals.createdAt,
        updatedAt: deals.updatedAt,
      })
      .from(deals)
      .innerJoin(customers, eq(deals.customerId, customers.id))
      .orderBy(desc(deals.createdAt));

    return NextResponse.json({ deals: rows });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = dealCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz fırsat verisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [existingCustomer] = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, parsed.data.customerId));

    if (!existingCustomer) {
      return NextResponse.json({ error: "Seçilen müşteri bulunamadı." }, { status: 404 });
    }

    const [created] = await db
      .insert(deals)
      .values({
        customerId: parsed.data.customerId,
        title: parsed.data.title,
        value: parsed.data.value,
        stage: parsed.data.stage,
        expectedCloseDate: emptyToNull(parsed.data.expectedCloseDate),
      })
      .returning();

    return NextResponse.json({ deal: created }, { status: 201 });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
