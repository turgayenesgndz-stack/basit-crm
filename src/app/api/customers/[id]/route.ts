import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { activities, customers, deals, tasks } from "@/db/schema";
import {
  customerUpdateSchema,
  emptyToNull,
  parseId,
} from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Geçersiz müşteri ID." }, { status: 400 });
    }

    const db = getDb();
    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, id));

    if (!customer) {
      return NextResponse.json({ error: "Müşteri bulunamadı." }, { status: 404 });
    }

    const [customerDeals, customerActivities, customerTasks] = await Promise.all([
      db
        .select()
        .from(deals)
        .where(eq(deals.customerId, id))
        .orderBy(desc(deals.createdAt)),
      db
        .select()
        .from(activities)
        .where(eq(activities.customerId, id))
        .orderBy(desc(activities.createdAt)),
      db
        .select()
        .from(tasks)
        .where(eq(tasks.customerId, id))
        .orderBy(desc(tasks.createdAt)),
    ]);

    return NextResponse.json({
      customer,
      deals: customerDeals,
      activities: customerActivities,
      tasks: customerTasks,
    });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Geçersiz müşteri ID." }, { status: 400 });
    }

    const body = await req.json();
    const parsed = customerUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz güncelleme verisi." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.fullName !== undefined) updates.fullName = parsed.data.fullName;
    if (parsed.data.company !== undefined) updates.company = emptyToNull(parsed.data.company);
    if (parsed.data.email !== undefined) updates.email = parsed.data.email;
    if (parsed.data.phone !== undefined) updates.phone = emptyToNull(parsed.data.phone);
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.source !== undefined) updates.source = emptyToNull(parsed.data.source);
    if (parsed.data.notes !== undefined) updates.notes = emptyToNull(parsed.data.notes);

    const db = getDb();
    const [updated] = await db
      .update(customers)
      .set(updates)
      .where(eq(customers.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Müşteri bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ customer: updated });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Geçersiz müşteri ID." }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(customers)
      .where(eq(customers.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Müşteri bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
