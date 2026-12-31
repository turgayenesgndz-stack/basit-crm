import { NextRequest, NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { customers, tasks } from "@/db/schema";
import { emptyToNull, taskCreateSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") ?? "all";

    const baseQuery = db
      .select({
        id: tasks.id,
        customerId: tasks.customerId,
        customerName: customers.fullName,
        title: tasks.title,
        dueDate: tasks.dueDate,
        completed: tasks.completed,
        createdAt: tasks.createdAt,
      })
      .from(tasks)
      .leftJoin(customers, eq(tasks.customerId, customers.id));

    const rows =
      filter === "open"
        ? await baseQuery
            .where(eq(tasks.completed, false))
            .orderBy(sql`${tasks.dueDate} asc nulls last`, desc(tasks.createdAt))
        : filter === "completed"
          ? await baseQuery
              .where(eq(tasks.completed, true))
              .orderBy(desc(tasks.createdAt))
          : await baseQuery.orderBy(
              tasks.completed,
              sql`${tasks.dueDate} asc nulls last`,
              desc(tasks.createdAt)
            );

    return NextResponse.json({ tasks: rows });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = taskCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Geçersiz görev verisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(tasks)
      .values({
        customerId: parsed.data.customerId ?? null,
        title: parsed.data.title,
        dueDate: emptyToNull(parsed.data.dueDate),
        completed: parsed.data.completed,
      })
      .returning();

    return NextResponse.json({ task: created }, { status: 201 });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
