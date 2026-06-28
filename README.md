# EcoAudit — Community Waste Logger

A web app for logging disposed waste with **verified GPS location** to prevent fraudulent entries.

Users log a waste entry (category + weight). Instead of typing a location, the app captures the user's **real latitude/longitude** from the browser's native Geolocation API. Every entry is saved to a database and shown on a live audit feed and an interactive map.

## Features

**Core (MVP)**
- Log a waste entry — category (Plastic, E-Waste, Organic, Paper, Glass, Metal) + weight in kg
- Validated geolocation — no manual location input; coordinates are captured automatically via the browser Geolocation API on submit
- Audit dashboard — a live feed of all submitted logs, including captured coordinates, with category filtering
- Live totaling — aggregated metrics (total weight, total E-Waste, entries, top category, logged today)
- Data persistence — all data saved to a Supabase (PostgreSQL) database

**Bonus**
- Interactive map (Leaflet + CARTO Voyager tiles) with custom colored pins per waste category, popups, and auto-fit bounds
- Proof of disposal — optional image upload stored in Supabase Storage
- Location error handling — graceful UI for denied / unavailable / timed-out location permissions

**Navigation**
- Sidebar navigation on desktop, collapsing to a bottom tab bar on mobile, with three focused screens: Log Entry, Map, and Dashboard. Waste log data is fetched once and shared across all three via a React context, so switching tabs is instant.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Frontend | React 18 |
| Database | Supabase (PostgreSQL) |
| Storage | Supabase Storage (proof images) |
| Map | Leaflet + CARTO Voyager tiles |
| Deployment | Vercel |

## Project Structure

```
ecoaudit/
├── app/
│   ├── api/logs/route.js     # GET all logs, POST a new log
│   ├── dashboard/page.js     # Dashboard tab: stats + filterable audit feed
│   ├── map/page.js           # Map tab: full-height interactive map
│   ├── globals.css           # All styling
│   ├── layout.js             # Root layout + Leaflet CSS
│   └── page.js               # Log Entry tab (default route): form + recent activity
├── components/
│   ├── AppShell.js           # Sidebar + topbar + content wrapper, shared across tabs
│   ├── Sidebar.js            # Desktop sidebar / mobile bottom nav
│   ├── Topbar.js             # Page title + live status pill
│   ├── WasteForm.js          # Entry form + geolocation + image upload
│   ├── RecentLogs.js         # Compact "recent activity" list on the Log Entry tab
│   ├── Dashboard.js          # Audit feed with category filter chips
│   ├── StatsBar.js           # Live aggregated metrics
│   └── WasteMap.js           # Interactive Leaflet map
├── lib/
│   ├── supabase.js           # Supabase client
│   ├── LogsContext.js        # Shared waste-log data + refetch, used by all tabs
│   └── categories.js         # Waste categories + colors
├── .env.local.example        # Environment variable template
└── package.json
```

## Running Locally

### 1. Prerequisites
- Node.js 18.17 or newer
- A free Supabase account ([supabase.com](https://supabase.com))

### 2. Clone and install
```bash
git clone https://github.com/YOUR_USERNAME/ecoaudit.git
cd ecoaudit
npm install
```

### 3. Set up Supabase
Create a project at [supabase.com](https://supabase.com), then run this SQL in the Supabase **SQL Editor**:

```sql
create table waste_logs (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  weight numeric not null,
  latitude double precision not null,
  longitude double precision not null,
  image_url text,
  created_at timestamptz default now()
);

alter table waste_logs enable row level security;

create policy "public read" on waste_logs
  for select using (true);

create policy "public insert" on waste_logs
  for insert with check (true);
```

For the image upload bonus, create a **public** Storage bucket named `proof-images`, then run this SQL so the anon key is allowed to upload to it (marking a bucket "Public" only allows public *downloads*, not uploads):

```sql
create policy "public insert proof-images"
on storage.objects for insert
to public
with check (bucket_id = 'proof-images');

create policy "public read proof-images"
on storage.objects for select
to public
using (bucket_id = 'proof-images');
```

### 4. Environment variables
Copy the example file and fill in your Supabase credentials (found in Supabase under **Settings → API**):
```bash
cp .env.local.example .env.local
```
```
NEXT_PUBLIC_SUPABASE_URL=https://yourproject.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

### 5. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

> **Note:** The Geolocation API requires a secure context. It works on `localhost` and on any HTTPS deployment (like Vercel).

## Deployment

Deployed on Vercel. Push the repo to GitHub, import it into Vercel, add the two environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`), and deploy.
