import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, initDB } from "@/lib/db";
import { calculateRAPP } from "@/lib/rapp";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await initDB();
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  if (date) {
    const [blocksResult, reflResult] = await Promise.all([
      db.execute({ sql: "SELECT * FROM time_blocks WHERE user_id = ? AND date = ?", args: [session.user.id, date] }),
      db.execute({ sql: "SELECT * FROM reflections WHERE user_id = ? AND date = ?", args: [session.user.id, date] }),
    ]);
    const blocks = blocksResult.rows.map((r) => ({ category: r.category as string, startTime: r.start_time as number, endTime: r.end_time as number }));
    const reflection = reflResult.rows[0] ? { mood: reflResult.rows[0].mood as number } : undefined;
    const score = calculateRAPP(blocks, reflection);
    const existing = await db.execute({ sql: "SELECT id FROM rapp_scores WHERE user_id = ? AND date = ?", args: [session.user.id, date] });
    if (existing.rows.length > 0) {
      await db.execute({ sql: "UPDATE rapp_scores SET relaxed=?, active_life=?, positive_thinking=?, protection=?, total=? WHERE user_id=? AND date=?", args: [score.relaxed, score.activeLife, score.positiveThinking, score.protection, score.total, session.user.id, date] });
    } else {
      await db.execute({ sql: "INSERT INTO rapp_scores (id, user_id, date, relaxed, active_life, positive_thinking, protection, total) VALUES (?,?,?,?,?,?,?,?)", args: [crypto.randomUUID(), session.user.id, date, score.relaxed, score.activeLife, score.positiveThinking, score.protection, score.total] });
    }
    return NextResponse.json({ date, ...score });
  }

  if (from && to) {
    const result = await db.execute({ sql: "SELECT * FROM rapp_scores WHERE user_id = ? AND date >= ? AND date <= ? ORDER BY date", args: [session.user.id, from, to] });
    return NextResponse.json(result.rows);
  }
  const result = await db.execute({ sql: "SELECT * FROM rapp_scores WHERE user_id = ? ORDER BY date DESC LIMIT 90", args: [session.user.id] });
  return NextResponse.json(result.rows);
}
