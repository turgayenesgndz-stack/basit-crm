import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { tasks } from "@/db/schema";
import { emptyToNull, parseId, taskUpdateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Geçersiz görev ID." }, { status: 400 });
    }

    const body = await req.json();
    const parsed = taskUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz güncelleme verisi." },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = {};
    if (parsed.data.customerId !== undefined) updates.customerId = parsed.data.customerId;
    if (parsed.data.title !== undefined) updates.title = parsed.data.title;
    if (parsed.data.dueDate !== undefined) updates.dueDate = emptyToNull(parsed.data.dueDate);
    if (parsed.data.completed !== undefined) updates.completed = parsed.data.completed;

    const db = getDb();
    const [updated] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Görev bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ task: updated });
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
      return NextResponse.json({ error: "Geçersiz görev ID." }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(tasks)
      .where(eq(tasks.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Görev bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
