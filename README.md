# Bittadey Song — বাংলা মিউজিক স্ট্রিমিং ওয়েবসাইট

A Bangla music streaming website (Next.js 16 + React 19 + PostgreSQL/Drizzle).
Songs stream from public YouTube videos — click a thumbnail and it plays.
The app lives in [`bengali-music-streaming-website/`](bengali-music-streaming-website/).

## ▶️ Deploy online (free, ~5 minutes)

### Option A — Vercel (recommended) + free Neon Postgres

1. **Database (free):** Create a free project at [neon.tech](https://neon.tech)
   and copy its connection string (`postgresql://...?sslmode=require`).
2. **Deploy:** On [vercel.com](https://vercel.com) → *Add New → Project* →
   import this GitHub repo
   (`shantadutta797-cmyk/Bittadey-song`). Set:
   - **Root Directory:** `bengali-music-streaming-website`
   - **Environment Variables:**
     - `DATABASE_URL` = your Neon connection string
     - `DATABASE_POOL_MAX` = `5`
     - `NEXT_PUBLIC_SITE_URL` = your Vercel URL (e.g. `https://bittadey-song.vercel.app`)
3. Click **Deploy**. Tables and the 78-song catalog are created/seeded
   automatically on first request (visit `/api/health` to verify:
   it should return `{"ok":true,"songs":78}`).

> No database handy yet? Vercel + Neon is enough — the site needs nothing else.

### Option B — Any Node host

```bash
cd bengali-music-streaming-website
cp .env.example .env.local   # fill in DATABASE_URL etc.
npm install
npm run build
npm run start                # serves on port 3000
```

### Option C — GitHub Pages static mirror (already live)

**https://shantadutta797-cmyk.github.io/Bittadey-song/**

A static export of the site (no database/server needed) served from the
`/docs` folder of this repo via GitHub Pages. It is a mirror of the same UI:
songs still play via YouTube embeds and favorites are kept in the browser,
but play/like counters do not persist (they need the dynamic deployment
above). To regenerate it after changing the catalog or UI:

```bash
cd bengali-music-streaming-website
npm run build:static   # writes ../docs
# then commit + push the regenerated docs/
```

## 🛠️ Local development

Prerequisites: Node 22+ and a PostgreSQL database (local, Docker, or free Neon).

```bash
cd bengali-music-streaming-website
cp .env.example .env.local   # set DATABASE_URL to your Postgres
npm install
npm run dev                  # http://localhost:3000
```

On first request the app creates tables and seeds the catalog from
`src/lib/catalog.ts` (edit that file to change songs/genres).

Useful scripts: `npm run lint`, `npm run typecheck`, `npm run build`,
`npm run db:generate` / `db:migrate` / `db:push` (Drizzle migrations).

## 📝 Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `DATABASE_POOL_MAX` | ❌ (default `10`) | Per-process `pg` pool size; keep `1`–`5` on free/serverless tiers |
| `NEXT_PUBLIC_SITE_URL` | ❌ | Public site URL for `sitemap.xml`/`robots.txt`; falls back to `localhost:3000` |

See [`bengali-music-streaming-website/.env.example`](bengali-music-streaming-website/.env.example).

## 🎵 Notes

- All songs stream from YouTube's public embeds; the site hosts no audio.
- Play/like counters persist in Postgres; trending charts rank by plays.
- Copyright in each song belongs to its respective artist/label.
