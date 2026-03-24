import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db, initDB } from "@/lib/db";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();
    if (!email || !password) return NextResponse.json({ error: "Email and password required" }, { status: 400 });

    await initDB();

    const existing = await db.execute({ sql: "SELECT id FROM users WHERE email = ?", args: [email] });
    if (existing.rows.length > 0) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

    const hash = await bcrypt.hash(password, 12);
    const id = randomUUID();
    await db.execute({ sql: "INSERT INTO users (id, email, name, password) VALUES (?, ?, ?, ?)", args: [id, email, name || null, hash] });

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
