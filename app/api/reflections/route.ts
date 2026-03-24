import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db, initDB } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await initDB();
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  if (date) {
    const result = await db.execute({ sql: "SELECT * FROM reflections WHERE user_id = ? AND date = ?", args: [session.user.id, date] });
    return NextResponse.json(result.rows[0] || null);
  }
  const result = await db.execute({ sql: "SELECT * FROM reflections WHERE user_id = ? ORDER BY date DESC LIMIT 30", args: [session.user.id] });
  return NextResponse.json(result.rows);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await initDB();
  const { date, mood, note, wins, lessons } = await req.json();
  const existing = await db.execute({ sql: "SELECT id FROM reflections WHERE user_id = ? AND date = ?", args: [session.user.id, date] });
  if (existing.rows.length > 0) {
    await db.execute({ sql: "UPDATE reflections SET mood=?, note=?, wins=?, lessons=? WHERE user_id=? AND date=?", args: [mood, note||null, wins||null, lessons||null, session.user.id, date] });
    return NextResponse.json({ updated: true });
  }
  const id = crypto.randomUUID();
  await db.execute({ sql: "INSERT INTO reflections (id, user_id, date, mood, note, wins, lessons) VALUES (?,?,?,?,?,?,?)", args: [id, session.user.id, date, mood, note||null, wins||null, lessons||null] });
  return NextResponse.json({ id });
}
