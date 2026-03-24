import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db, initDB } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const { email, password, name } = await req.json();
    if (!email || !password) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    const exists = await db.execute({ sql: "SELECT id FROM users WHERE email = ?", args: [email] });
    if (exists.rows.length > 0) return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    const hash = await bcrypt.hash(password, 12);
    const id = crypto.randomUUID();
    await db.execute({ sql: "INSERT INTO users (id, email, name, password) VALUES (?, ?, ?, ?)", args: [id, email, name || null, hash] });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
