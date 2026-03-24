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
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  let result;
  if (date) {
    result = await db.execute({ sql: "SELECT * FROM time_blocks WHERE user_id = ? AND date = ? ORDER BY start_time", args: [session.user.id, date] });
  } else if (from && to) {
    result = await db.execute({ sql: "SELECT * FROM time_blocks WHERE user_id = ? AND date >= ? AND date <= ? ORDER BY date, start_time", args: [session.user.id, from, to] });
  } else {
    result = await db.execute({ sql: "SELECT * FROM time_blocks WHERE user_id = ? ORDER BY date DESC, start_time LIMIT 500", args: [session.user.id] });
  }
  return NextResponse.json(result.rows);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await initDB();
  const body = await req.json();
  const { date, startTime, endTime, category, note } = body;
  if (!date || startTime === undefined || endTime === undefined || !category)
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  const id = crypto.randomUUID();
  await db.execute({ sql: "INSERT INTO time_blocks (id, user_id, date, start_time, end_time, category, note) VALUES (?, ?, ?, ?, ?, ?, ?)", args: [id, session.user.id, date, startTime, endTime, category, note || null] });
  return NextResponse.json({ id, date, startTime, endTime, category, note });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await initDB();
  const { id } = await req.json();
  await db.execute({ sql: "DELETE FROM time_blocks WHERE id = ? AND user_id = ?", args: [id, session.user.id] });
  return NextResponse.json({ success: true });
}
