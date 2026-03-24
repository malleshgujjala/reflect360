/**
 * Run with: node scripts/seed.js
 * Creates a demo user with 30 days of sample data
 */

const { createClient } = require("@libsql/client");
const bcrypt = require("bcryptjs");

const db = createClient({ url: "file:./dev.db" });

async function initDB() {
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, password TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS time_blocks (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, date TEXT NOT NULL, start_time INTEGER NOT NULL, end_time INTEGER NOT NULL, category TEXT NOT NULL, note TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS reflections (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, date TEXT NOT NULL, mood INTEGER DEFAULT 5, note TEXT, wins TEXT, lessons TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS rapp_scores (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, date TEXT NOT NULL, relaxed REAL DEFAULT 0, active_life REAL DEFAULT 0, positive_thinking REAL DEFAULT 0, protection REAL DEFAULT 0, total REAL DEFAULT 0, notes TEXT, created_at TEXT DEFAULT (datetime('now')), UNIQUE(user_id, date));
  `);
}

function randomBetween(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function uuid() { return require("crypto").randomUUID(); }

const DAILY_TEMPLATES = [
  // weekday heavy work
  [
    { category: "sleeping", start: 0, end: 7 * 60 },
    { category: "exercise", start: 7 * 60, end: 8 * 60 },
    { category: "eating", start: 8 * 60, end: 8 * 60 + 30 },
    { category: "working", start: 9 * 60, end: 13 * 60 },
    { category: "eating", start: 13 * 60, end: 13 * 60 + 30 },
    { category: "working", start: 14 * 60, end: 18 * 60 },
    { category: "learning", start: 18 * 60, end: 19 * 60 },
    { category: "family", start: 19 * 60, end: 20 * 60 },
    { category: "eating", start: 20 * 60, end: 20 * 60 + 30 },
    { category: "entertainment", start: 21 * 60, end: 22 * 60 },
    { category: "reflection", start: 22 * 60, end: 22 * 60 + 30 },
    { category: "sleeping", start: 23 * 60, end: 24 * 60 },
  ],
  // weekend active day
  [
    { category: "sleeping", start: 0, end: 8 * 60 + 30 },
    { category: "meditation", start: 8 * 60 + 30, end: 9 * 60 },
    { category: "eating", start: 9 * 60, end: 9 * 60 + 30 },
    { category: "exercise", start: 10 * 60, end: 11 * 60 + 30 },
    { category: "walking", start: 11 * 60 + 30, end: 12 * 60 + 30 },
    { category: "eating", start: 13 * 60, end: 13 * 60 + 30 },
    { category: "reading", start: 14 * 60, end: 16 * 60 },
    { category: "social", start: 16 * 60, end: 19 * 60 },
    { category: "eating", start: 19 * 60, end: 19 * 60 + 30 },
    { category: "entertainment", start: 20 * 60, end: 22 * 60 },
    { category: "sleeping", start: 23 * 60, end: 24 * 60 },
  ],
];

async function seed() {
  await initDB();

  // Create demo user
  const hash = await bcrypt.hash("demo1234", 12);
  const userId = uuid();
  try {
    await db.execute({ sql: "INSERT INTO users (id, email, name, password) VALUES (?, ?, ?, ?)", args: [userId, "demo@reflect360.app", "Demo User", hash] });
    console.log("✓ Created demo user: demo@reflect360.app / demo1234");
  } catch {
    const existing = await db.execute({ sql: "SELECT id FROM users WHERE email = ?", args: ["demo@reflect360.app"] });
    if (existing.rows.length) {
      console.log("Demo user already exists, seeding data for existing user...");
      const uid = existing.rows[0].id;
      await seedData(uid);
      return;
    }
  }
  await seedData(userId);
}

async function seedData(userId) {
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().split("T")[0];
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const template = DAILY_TEMPLATES[isWeekend ? 1 : 0];

    // Add some variation
    const variation = randomBetween(-30, 30);

    for (const block of template) {
      await db.execute({
        sql: "INSERT OR IGNORE INTO time_blocks (id, user_id, date, start_time, end_time, category) VALUES (?,?,?,?,?,?)",
        args: [uuid(), userId, date, Math.max(0, block.start + (Math.random() > 0.7 ? variation : 0)), Math.min(1440, block.end + (Math.random() > 0.7 ? variation : 0)), block.category],
      });
    }

    // Reflection
    const mood = randomBetween(6, 9);
    await db.execute({
      sql: "INSERT OR IGNORE INTO reflections (id, user_id, date, mood, note) VALUES (?,?,?,?,?)",
      args: [uuid(), userId, date, mood, `Day ${30 - i} reflection — mood ${mood}/10`],
    });

    // Simple RAPP calc
    const relaxed = isWeekend ? randomBetween(18, 23) : randomBetween(14, 20);
    const activeLife = isWeekend ? randomBetween(18, 25) : randomBetween(12, 20);
    const positiveThinking = randomBetween(15, 23);
    const protection = randomBetween(14, 22);
    const total = relaxed + activeLife + positiveThinking + protection;

    await db.execute({
      sql: "INSERT OR IGNORE INTO rapp_scores (id, user_id, date, relaxed, active_life, positive_thinking, protection, total) VALUES (?,?,?,?,?,?,?,?)",
      args: [uuid(), userId, date, relaxed, activeLife, positiveThinking, protection, total],
    });
  }
  console.log("✓ Seeded 30 days of demo data");
  console.log("\nReady! Run: npm run dev");
}

seed().catch(console.error).finally(() => process.exit(0));
