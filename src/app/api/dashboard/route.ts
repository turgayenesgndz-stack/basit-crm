import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, getDbErrorMessage } from "@/db";
import { activities, customers, deals, tasks } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();

    const [
      customerStats,
      statusRows,
      dealRows,
      openTaskCountRow,
      recentCustomers,
      upcomingTasks,
      recentActivities,
    ] = await Promise.all([
      db.select({ total: sql<number>`count(*)::int` }).from(customers),
      db
        .select({
          status: customers.status,
          count: sql<number>`count(*)::int`,
        })
        .from(customers)
        .groupBy(customers.status),
      db
        .select({
          stage: deals.stage,
          count: sql<number>`count(*)::int`,
          totalValue: sql<number>`coalesce(sum(${deals.value}), 0)::int`,
        })
        .from(deals)
        .groupBy(deals.stage),
      db
        .select({ total: sql<number>`count(*)::int` })
        .from(tasks)
        .where(eq(tasks.completed, false)),
      db
        .select()
        .from(customers)
        .orderBy(desc(customers.createdAt))
        .limit(5),
      db
        .select({
          id: tasks.id,
          title: tasks.title,
          dueDate: tasks.dueDate,
          completed: tasks.completed,
          customerId: tasks.customerId,
          customerName: customers.fullName,
        })
        .from(tasks)
        .leftJoin(customers, eq(tasks.customerId, customers.id))
        .where(eq(tasks.completed, false))
        .orderBy(sql`${tasks.dueDate} asc nulls last`, desc(tasks.createdAt))
        .limit(5),
      db
        .select({
          id: activities.id,
          type: activities.type,
          description: activities.description,
          createdAt: activities.createdAt,
          customerId: activities.customerId,
          customerName: customers.fullName,
        })
        .from(activities)
        .innerJoin(customers, eq(activities.customerId, customers.id))
        .orderBy(desc(activities.createdAt))
        .limit(6),
    ]);

    const statusCounts: Record<string, number> = {
      new: 0,
      contacted: 0,
      proposal: 0,
      won: 0,
      lost: 0,
    };
    for (const row of statusRows) {
      statusCounts[row.status] = row.count;
    }

    let activeDealsCount = 0;
    let activePipelineValue = 0;
    let wonValue = 0;
    let wonDealsCount = 0;

    for (const row of dealRows) {
      if (row.stage === "won") {
        wonValue = row.totalValue;
        wonDealsCount = row.count;
      } else if (row.stage !== "lost") {
        activeDealsCount += row.count;
        activePipelineValue += row.totalValue;
      }
    }

    return NextResponse.json({
      summary: {
        totalCustomers: customerStats[0]?.total ?? 0,
        activeDealsCount,
        activePipelineValue,
        wonValue,
        wonDealsCount,
        openTasksCount: openTaskCountRow[0]?.total ?? 0,
      },
      statusCounts,
      recentCustomers,
      upcomingTasks,
      recentActivities,
    });
  } catch (error) {
    const err = getDbErrorMessage(error);
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }
}
