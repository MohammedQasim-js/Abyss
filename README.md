# ABYSS — Interactive Astronomy & Astrophysics Observatory

ABYSS is an interactive astronomy learning platform combining 3D celestial exploration, deterministic physics simulations, guided cosmic journeys, structured learning modules with quizzes, an AI Astronomy Companion, and optional Supabase cloud persistence across devices.

---

## Project Overview

- **Overview (`/`)**: Dashboard highlighting featured celestial bodies, cosmic journeys, Physics Lab previews, and live learner progress.
- **3D Cosmic Explorer (`/explorer`, `/explorer/[slug]`)**: Searchable and filterable catalog of 14 celestial objects with interactive Three.js 3D visualizations, curated high-resolution astronomical imagery, scientific dossiers (marking observed vs. modeled properties), and cross-links to related simulations and journeys.
- **Physics Lab (`/physics-lab`)**: Deterministic client-side numerical engines separated cleanly from React UI (`lib/physics/`):
  - *Orbital Mechanics*: Newtonian two-body Velocity-Verlet integrator (`lib/physics/orbital-dynamics.ts`).
  - *Gravitational Lensing*: Point-mass gravitational lens equation (`lib/physics/lensing.ts`).
  - *Relativity & Spacetime*: Schwarzschild metric calculations (`lib/physics/relativity.ts`).
  - *Stellar Evolution & Habitable Zones*: Stefan–Boltzmann / Kopparapu-inspired stellar scaling (`lib/physics/stellar.ts`).
- **Cosmic Journeys (`/journeys`, `/journeys/[slug]`)**: Multi-stage interactive narratives with embedded concept checks, end-of-journey assessments, and interactive Schwarzschild spacetime demonstrations (`JourneyStageVisual.tsx`).
- **Learning Hub (`/learning`, `/learning/[slug]`)**: Structured curriculum modules with difficulty filtering, reading/completion tracking, and scored multiple-choice quizzes with immediate feedback.
- **Progress & Account (`/progress`, `/settings`, `/auth`, `/auth/reset-password`)**: Guest learning continues locally in `localStorage` without forced registration. Signed-in users sync profiles, preferences, avatars, completed lessons/journeys, quiz history, and AI chat sessions via Supabase with Row Level Security (RLS), and can safely merge prior local guest activity on sign-in.
- **NASA Scientific Data Integrations (`/api/nasa/apod`, `/api/nasa/exoplanets`, `/api/nasa/media`)**: Integrates NASA Astronomy Picture of the Day (APOD), Caltech/IPAC NASA Exoplanet Archive TAP (`pscomppars`), NASA Image & Video Library, and NASA Eyes companion destinations (`science.nasa.gov/eyes/`, `eyes.nasa.gov`) with response validation, deduplication, server-side caching, retrieval timestamps, observed vs. artistic badges, and curated fallbacks.
- **AI Astronomy Companion (`POST /api/ai/chat`)**: Context-aware educational tutor powered server-side via OpenRouter (`meta/muse-ember-1.1:free`) with strict scientific disclaimers (does not fabricate calculations) and an explicit offline/demo mode when no API key is configured.

---

## Technology Stack

- **Framework**: Next.js 15 (App Router, `output: 'standalone'`) & React 19
- **Language**: TypeScript
- **Styling & Animation**: Tailwind CSS v4, Motion (`motion/react`), Lucide Icons (`lucide-react`)
- **3D Rendering**: Three.js (`three` with `OrbitControls`, `RoomEnvironment`)
- **Backend & Auth**: Supabase (`@supabase/supabase-js`, `@supabase/ssr`) — PostgreSQL with RLS, Auth, and Storage
- **AI Integration**: OpenRouter API (server-side route handlers in `app/api/ai/chat/route.ts`)

---

## Installation

**Prerequisites**: Node.js 20+ (LTS recommended) and npm.

1. Clone or open the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
3. Fill in the required environment variables described below.

---

## Environment Variables

Configure these in `.env` (for local development) or in your hosting platform's secret manager. **Never prefix server secrets with `NEXT_PUBLIC_` or commit `.env` files.**

| Variable | Scope | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server | For auth/cloud sync | Your Supabase project URL (`https://<ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server | For auth/cloud sync | Public anonymous / publishable key enforced by Supabase RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Server admin tasks | Privileged Supabase service-role key (`lib/supabase/admin.ts`). **Never expose to browser code.** |
| `OPENROUTER_API_KEY` | Server only | For live AI Companion | Secret key used by `app/api/ai/chat/route.ts` for OpenRouter requests. Without it, the companion offers offline Demo Mode. |
| `NASA_API_KEY` | Server only | Optional | Server-only key from [api.nasa.gov](https://api.nasa.gov/) for higher APOD rate limits (defaults server-side to `DEMO_KEY`). Never prefix with `NEXT_PUBLIC_`. |
| `GEMINI_API_KEY` | Server only | Optional | Legacy optional key placeholder preserved in `.env.example`. |
| `APP_URL` | Server / Build | Recommended in prod | Canonical deployed application URL for self-referential links and auth callbacks. |

---

## Supabase Setup

Guest exploration works immediately without Supabase configured. To enable accounts, cross-device progress, avatars, and persistent chat history:

1. Create a Supabase project and copy your URL, anon key, and service role key into `.env`.
2. Execute the four non-destructive SQL migrations in strict order using the **Supabase Dashboard → SQL Editor** or Supabase CLI (`supabase db push`):
   1. `supabase/migrations/20261212000001_initial_abyss_schema.sql` — Schema (`profiles`, `user_preferences`, `celestial_objects`, `learning_modules`, `journeys`, `journey_steps`, `journey_sessions`, `quiz_attempts`, `user_progress`, `chat_sessions`, `chat_messages`), foreign keys, indexes, RLS policies, and `avatars` Storage bucket.
   2. `supabase/migrations/20261212000002_seed_public_catalog.sql` — Initial baseline public catalog rows (`ON CONFLICT DO NOTHING`).
   3. `supabase/migrations/20261212000003_align_public_catalog.sql` — Adds `journeys.metadata` and upserts the full application catalog (14 `celestial_objects`, 8 `learning_modules`, 3 `journeys`, 15 `journey_steps`).
   4. `supabase/migrations/20261212000004_grant_table_privileges.sql` — Grants required PostgreSQL schema/table privileges to `anon`, `authenticated`, and `service_role`, and backfills any missing `profiles`/`user_preferences` rows.
3. In **Supabase Dashboard → Authentication → URL Configuration**, add your redirect callback URLs:
   - `http://localhost:3000/auth/callback`
   - `https://<your-production-domain>/auth/callback`

See [supabase/README.md](./supabase/README.md) for additional schema details.

---

## OpenRouter Setup

1. Create an API key at [OpenRouter](https://openrouter.ai/).
2. Set `OPENROUTER_API_KEY=<your-key>` in `.env`.
3. `app/api/ai/chat/route.ts` keeps the key strictly server-side and defaults to `meta/muse-ember-1.1:free` (`OPENROUTER_MODEL` in `lib/ai/abyss-ai.ts`).
4. Verify configuration via `GET /api/ai/chat` (returns `{ configured: true | false, model, demoAvailable }`). When unconfigured or offline, users can explicitly activate **Demo Mode** inside the Companion drawer.

---

## Development Commands

```bash
# Start Next.js development server (default port 3000)
npm run dev

# Lint all files with ESLint
npm run lint

# Run TypeScript type check
npx next typegen && npx tsc --noEmit

# Build production standalone bundle
npm run build

# Clear build cache
npm run clean
```

---

## Deployment Instructions

`next.config.ts` is configured with `output: 'standalone'`.

1. **Provision Environment**: Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, and `APP_URL` in your hosting environment.
2. **Apply Database Migrations**: Ensure migrations `000001` through `000004` have been executed on your target Supabase database and `/auth/callback` is whitelisted in Supabase Auth URL Configuration.
3. **Build**:
   ```bash
   npm ci
   npm run build
   ```
4. **Run Standalone Server** (e.g. Docker / Node host / Cloud Run):
   Copy `.next/static` into `.next/standalone/.next/static` and `public/` into `.next/standalone/public/` (if deploying static assets alongside the standalone bundle), then launch:
   ```bash
   node .next/standalone/server.js
   ```
   Or deploy the repository directly to **Vercel**, which handles Next.js builds, static assets, and API routes automatically.
