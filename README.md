# TREAST Web (Next.js + Tailwind + TypeScript)

## Stack
- Next.js (App Router)
- TailwindCSS
- TypeScript
- Prisma (Supabase Postgres schema in `/db`)

## Routes
- `/home`
- `/browse`
- `/search`
- `/shorts`
- `/coming-soon`
- `/title/[id]`
- `/watch/[slug]`
- `/artist/[slug]`
- `/player/[id]`
- `/library`
- `/profile`

## Run
```bash
cd "/Users/rms/Desktop/Treast Entertainment/treast-web"
cp .env.example .env
npm install
npm run dev
```

## Prisma
```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

For production on Vercel, set:
- `DATABASE_URL` -> Supabase pooled URL (`pgbouncer=true`)
- `DIRECT_URL` -> Supabase direct URL (no pgbouncer)

## YouTube Auto Sync
1. Set environment variables in `.env`:
```bash
YOUTUBE_API_KEY="your_google_api_key"
YOUTUBE_SYNC_SECRET="your_secret_token"
YOUTUBE_SYNC_MAX_VIDEOS="30"
YOUTUBE_SYNC_CHANNELS='[{"handleOrId":"@TreastDrama","category":"Malay Drama","tags":["treast","drama"],"artistTags":[]},{"handleOrId":"@treastofficial","category":"Music Video","tags":["treast","music"],"artistTags":["Emma"],"forceStandalone":true}]'
```
2. Trigger sync manually:
```bash
curl "http://localhost:3000/api/sync/youtube?secret=your_secret_token"
```
Optional manual batch size:
```bash
curl "http://localhost:3000/api/sync/youtube?secret=your_secret_token&max=15"
```

The sync will import/update videos by `source_video_id`, auto-classify music channel items as standalone, and detect episodic titles (`Episode`, `Ep`, `S1E1`) to build series->episodes.
It also writes artist tags (`artist:Name`) from channel config (`artistTags`) and title/description patterns (`feat`, `ft`, `artist:`), powering `/artist/[slug]`.
