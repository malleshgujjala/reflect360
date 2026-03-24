# Reflect360

**Life OS for Self-Awareness** — Track your time, understand your patterns, and measure how well you lived each day.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Auth**: NextAuth v4 (email/password with JWT)
- **Database**: SQLite via `@libsql/client`
- **UI**: Tailwind CSS + custom design system
- **Charts**: Recharts
- **Icons**: Lucide React
- **Fonts**: Syne (display), DM Sans (body), IBM Plex Mono

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Create `.env.local` in the root:
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="your-secret-key-change-in-production"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Seed demo data
```bash
node scripts/seed.js
```
This creates:
- Demo user: `demo@reflect360.app` / `demo1234`
- 30 days of realistic time tracking data

### 4. Run the dev server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

---

## Pages

| Route | Description |
|---|---|
| `/` | Marketing landing page |
| `/login` | Sign in |
| `/signup` | Create account |
| `/dashboard` | Time grid (7-day view) |
| `/dashboard/rapp` | RAPP score deep dive |
| `/dashboard/analytics` | Full analytics dashboard |

---

## API Routes

| Endpoint | Methods | Description |
|---|---|---|
| `/api/auth/[...nextauth]` | GET, POST | Auth (NextAuth) |
| `/api/signup` | POST | Create account |
| `/api/time-blocks` | GET, POST, DELETE | Time block CRUD |
| `/api/rapp` | GET | Calculate & retrieve RAPP scores |
| `/api/reflections` | GET, POST | Daily reflections |
| `/api/analytics` | GET | Aggregated analytics data |

---

## RAPP Score

The RAPP Alignment Score is a daily score out of 100 across four pillars:

| Pillar | Max | Measures |
|---|---|---|
| **Relaxed** | 25 | Sleep quality, meditation, calm activities |
| **Active Life** | 25 | Exercise, walking, movement |
| **Positive Thinking** | 25 | Mood, learning, social connection, reflection |
| **Protection** | 25 | Eating habits, self-care, tracking consistency |

**Score Labels:**
- 90–100: Peak Alignment
- 75–89: Strong Alignment
- 60–74: Balanced
- 45–59: Developing
- 30–44: Needs Attention
- 0–29: Low Alignment

---

## Deploying to Production

### Vercel (recommended)
```bash
npm i -g vercel
vercel
```

Set environment variables in Vercel dashboard:
- `DATABASE_URL` — use a persistent DB (e.g. Turso: `libsql://your-db.turso.io`)
- `NEXTAUTH_SECRET` — random 32+ char string
- `NEXTAUTH_URL` — your production URL

### Turso (production database)
```bash
npm i -g turso
turso auth login
turso db create reflect360
turso db show reflect360 --url  # → use as DATABASE_URL
turso db tokens create reflect360  # → use as auth token
```

Update `DATABASE_URL`:
```env
DATABASE_URL="libsql://reflect360-yourname.turso.io"
TURSO_AUTH_TOKEN="your-token"
```

Update `lib/db.ts` to pass `authToken` when using Turso.

---

## Development Notes

- Time is stored as **minutes from midnight** (0–1439)
- All dates are `YYYY-MM-DD` strings
- RAPP scores are auto-calculated from time blocks + reflection mood
- The time grid shows 5:00 AM → 12:00 AM in 30-min slots
- Double-click a time block to delete it
- Drag across empty slots to add a new block
