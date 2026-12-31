import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { deals } from "@/db/schema";
import { dealUpdateSchema, emptyToNull, parseId } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Geçersiz fırsat ID." }, { status: 400 });
    }

    const body = await req.json();
    const parsed = dealUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz güncelleme verisi." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.customerId !== undefined) updates.customerId = parsed.data.customerId;
    if (parsed.data.title !== undefined) updates.title = parsed.data.title;
    if (parsed.data.value !== undefined) updates.value = parsed.data.value;
    if (parsed.data.stage !== undefined) updates.stage = parsed.data.stage;
    if (parsed.data.expectedCloseDate !== undefined) {
      updates.expectedCloseDate = emptyToNull(parsed.data.expectedCloseDate);
    }

    const db = getDb();
    const [updated] = await db
      .update(deals)
      .set(updates)
      .where(eq(deals.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Fırsat bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ deal: updated });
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
      return NextResponse.json({ error: "Geçersiz fırsat ID." }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(deals)
      .where(eq(deals.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Fırsat bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
