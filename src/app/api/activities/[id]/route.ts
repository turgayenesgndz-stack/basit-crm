import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { activities } from "@/db/schema";
import { parseId } from "@/lib/validators";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_req: NextRequest, context: RouteContext) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "Geçersiz aktivite ID." }, { status: 400 });
    }

    const db = getDb();
    const [deleted] = await db
      .delete(activities)
      .where(eq(activities.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "Aktivite bulunamadı." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
