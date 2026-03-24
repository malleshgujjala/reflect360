import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, initDB } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await initDB();
  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  const [catResult, dailyResult, rappResult, moodResult, statsResult, avgRappResult] = await Promise.all([
    db.execute({ sql: "SELECT category, SUM(end_time - start_time) as total_minutes FROM time_blocks WHERE user_id=? AND date>=? AND date<=? GROUP BY category ORDER BY total_minutes DESC", args: [session.user.id, from, to] }),
    db.execute({ sql: "SELECT date, SUM(end_time - start_time) / 60.0 as hours FROM time_blocks WHERE user_id=? AND date>=? AND date<=? GROUP BY date ORDER BY date", args: [session.user.id, from, to] }),
    db.execute({ sql: "SELECT date, total, relaxed, active_life, positive_thinking, protection FROM rapp_scores WHERE user_id=? AND date>=? AND date<=? ORDER BY date", args: [session.user.id, from, to] }),
    db.execute({ sql: "SELECT date, mood FROM reflections WHERE user_id=? AND date>=? AND date<=? ORDER BY date", args: [session.user.id, from, to] }),
    db.execute({ sql: "SELECT COUNT(DISTINCT date) as days_tracked, SUM(end_time - start_time) / 60.0 as total_hours FROM time_blocks WHERE user_id=? AND date>=? AND date<=?", args: [session.user.id, from, to] }),
    db.execute({ sql: "SELECT AVG(total) as avg_rapp, MAX(total) as max_rapp FROM rapp_scores WHERE user_id=? AND date>=? AND date<=?", args: [session.user.id, from, to] }),
  ]);

  return NextResponse.json({
    categories: catResult.rows,
    daily: dailyResult.rows,
    rapp: rappResult.rows,
    mood: moodResult.rows,
    stats: statsResult.rows[0],
    rappStats: avgRappResult.rows[0],
  });
}
