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
- **AI Astronomy Companion (`POST /api/ai/chat`)**: Context-aware educational tutor powered server-side via OpenRouter with native automatic fallback across free models (`google/gemma-4-31b-it:free`, `nvidia/nemotron-3.5-lightning:free`, `z-ai/glm-5.3:free`), strict scientific disclaimers (does not fabricate calculations), and an explicit offline/demo mode when no API key is configured.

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

Configure these in `.env` (for local development) or in your hosting platform's environment/secret manager. **`NEXT_PUBLIC_*` values are inlined into client bundles at build time, so set them before running `npm run build`.** Never prefix server secrets with `NEXT_PUBLIC_` or commit `.env` files.

| Variable | Scope / Timing | Required | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Client & Server; set before build | For auth/cloud sync | Your Supabase project URL (`https://<ref>.supabase.co`). Leave unset for guest-only mode. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client & Server; set before build | For auth/cloud sync | Public anonymous / publishable key enforced by Supabase RLS. Leave unset for guest-only mode. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server runtime only | Conditional | Only needed if server-side admin helpers in `lib/supabase/admin.ts` are used; current application routes do not require it. **Never expose to browser code.** |
| `OPENROUTER_API_KEY` | Server runtime only | For live AI Companion | Secret key used by `app/api/ai/chat/route.ts` for OpenRouter requests. Without it, the companion offers explicit Demo Mode. |
| `NARRATION_TTS_PRIMARY_MODEL` | Server runtime only | Optional | Primary Journey narration TTS model. Only the free `fish-audio/s3-pro:free` (default) is accepted; paid IDs are ignored. |
| `NARRATION_TTS_FALLBACK_MODEL` | Server runtime only | Optional | Fallback Journey narration TTS model. Only the free `fish-audio/s2.1-pro-free:free` (default) is accepted; paid IDs are ignored. |
| `NASA_API_KEY` | Server runtime only | Optional | Server-only key from [api.nasa.gov](https://api.nasa.gov/) for higher APOD rate limits (defaults server-side to `DEMO_KEY`). Never prefix with `NEXT_PUBLIC_`. |

Build-time catalog fetches from Supabase are skipped because all application routes render dynamically per request for the CSP nonce; production `next build` does not require network access to Supabase.

---

## Supabase Setup

Guest exploration works immediately without Supabase configured. To enable accounts, cross-device progress, avatars, and persistent chat history:

1. Create a Supabase project and copy your URL, anon key, and service role key into `.env`.
2. Execute the four non-destructive SQL migrations in strict order using the **Supabase Dashboard → SQL Editor** or Supabase CLI (`supabase db push`):
   1. `supabase/migrations/20261212000001_initial_abyss_schema.sql` — Schema (`profiles`, `user_preferences`, `celestial_objects`, `learning_modules`, `journeys`, `journey_steps`, `journey_sessions`, `quiz_attempts`, `user_progress`, `chat_sessions`, `chat_messages`), foreign keys, indexes, RLS policies, and `avatars` Storage bucket.
   2. `supabase/migrations/20261212000002_seed_public_catalog.sql` — Initial baseline public catalog rows (`ON CONFLICT DO NOTHING`).
   3. `supabase/migrations/20261212000003_align_public_catalog.sql` — Adds `journeys.metadata` and upserts the full application catalog (14 `celestial_objects`, 8 `learning_modules`, 3 `journeys`, 15 `journey_steps`).
   4. `supabase/migrations/20261212000004_grant_table_privileges.sql` — Grants required PostgreSQL schema/table privileges to `anon`, `authenticated`, and `service_role`, and backfills any missing `profiles`/`user_preferences` rows.
3. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Set **Site URL** to your production origin (`https://<your-production-domain>`).
   - Add these **Redirect URLs** for production and local development:
     - `https://<your-production-domain>/auth/callback`
     - `https://<your-production-domain>/auth/reset-password`
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/auth/reset-password`
   - `/auth/callback` exchanges PKCE codes and OTP tokens; signup confirmation redirects to `/auth/callback?next=/settings`, and password recovery redirects to `/auth/callback?next=/auth/reset-password`, which lands on `/auth/reset-password`. If your Supabase project rejects the query string during redirect validation, add `https://<your-production-domain>/auth/callback?next=*` (and the localhost equivalent) alongside the entries above.
   - Auth redirects are built from the browser's current origin, so custom domains and preview URLs need their own callback entries. ABYSS uses email/password auth; no OAuth providers or `APP_URL` variable are required.

See [supabase/README.md](./supabase/README.md) for additional schema details.

---

## OpenRouter Setup

1. Create an API key at [OpenRouter](https://openrouter.ai/).
2. Set `OPENROUTER_API_KEY=<your-key>` in `.env`. `app/api/ai/chat/route.ts` keeps the key strictly server-side.
3. No single-model variable is needed. Requests send OpenRouter's native `models` priority list, all on `:free` variants: `google/gemma-4-31b-it:free`, `nvidia/nemotron-3.5-lightning:free`, then `z-ai/glm-5.3:free`. OpenRouter handles sequential fallback inside one request, and the response's `model` metadata identifies which model answered.
4. Verify configuration via `GET /api/ai/chat` (returns `{ configured: true | false, model, demoAvailable }`, where `model` is the primary priority entry). When unconfigured or offline, users can explicitly activate **Demo Mode** inside the Companion drawer.
5. Live chat requests are non-streaming, validate and cap request bodies, time out upstream calls, retry only bounded HTTP 429 responses with backoff, and map provider failures without exposing secrets. Model fallback cannot recover invalid API keys, malformed requests, or exhausted account-wide quotas. Assistant markdown supports headings, emphasis, lists, GFM tables, inline/block code, and safe `http(s)` links; raw HTML is skipped and markdown images are not auto-loaded.
6. Journey narration uses `POST /api/journeys/narration` to synthesize the server-resolved canonical Narrative Scene text with Fish Audio (`fish-audio/s3-pro:free`, then `fish-audio/s2.1-pro-free:free` on eligible failures). Source priority is hash-verified local MP3, then hash- and model-keyed IndexedDB cached MP3, then live TTS requested only after the user presses Play. The central manifest lives in `lib/audio/journey-narration-manifest.ts` (generated entries in `lib/audio/journey-narration-assets.generated.ts`).
7. Optional static narration assets can be generated for explicitly selected stages with `npm run narration:generate -- --journey into-the-abyss --stages abyss-4` (use `--force` to replace an existing matching stage; requires server-side `OPENROUTER_API_KEY`). The utility validates MP3 output, writes `public/audio/journeys/<journey>/<stage>.mp3`, and updates the manifest hash, duration, and model metadata without committing placeholder audio.

---

## Security Hardening

- **CSP**: `middleware.ts` emits a fresh nonce-based `Content-Security-Policy` on every request; Next.js reads the nonce from the forwarded request CSP and applies it to framework/hydration scripts. Production `script-src` uses `'self' 'nonce-...' 'strict-dynamic'` with no `'unsafe-inline'` or `'unsafe-eval'`; development adds `'unsafe-eval'` and local WebSocket origins for HMR. `style-src` retains `'unsafe-inline'` because React/Motion use dynamic `style=""` attributes that nonces cannot authorize. `app/layout.tsx` forces dynamic rendering so static prerendered HTML never ships stale nonceless scripts. Shared NASA/video media host allowlists live in `lib/security/media-hosts.ts` and are used by both CSP and server/client URL validation.
- **Input validation**: Account, progress, preferences, profile, chat-session, AI, and NASA proxy routes use dependency-free validators under `lib/validation/` with strict field/type/range checks and bounded JSON/multipart readers under `lib/http/`. Existing error contracts are preserved.
- **Secrets and logs**: Server-only keys (`SUPABASE_SERVICE_ROLE_KEY`, `OPENROUTER_API_KEY`, `NASA_API_KEY`) are never imported by client code; DB diagnostics are sanitized/redacted before logging and raw database errors are not returned to clients.
- **Rate limiting**: No shared limiter provider is configured yet. See [docs/rate-limiting.md](./docs/rate-limiting.md) for the infrastructure-ready Upstash Redis plan, endpoint budgets, 429 contract, environment variables, and deployment steps.

---

## Development Commands

```bash
# Start Next.js development server (default port 3000)
npm run dev

# Lint all files with ESLint
npm run lint

# Run deterministic unit/route tests (mocked OpenRouter responses)
npm test

# Generate selected static Journey narration MP3s and update the manifest
npm run narration:generate -- --journey into-the-abyss --stages abyss-4

# Run TypeScript type check
npx next typegen && npx tsc --noEmit

# Build production standalone bundle and copy static assets
npm run build

# Start the standalone production server (PORT defaults to 3000)
npm run start

# Clear build cache
npm run clean
```

`npm run build` runs `postbuild` (`scripts/prepare-standalone.mjs`), which copies `.next/static` and `public/` (when present) into `.next/standalone`. `npm run start` is `node .next/standalone/server.js`; do not use `next start` with `output: 'standalone'`.

---

## Deployment Instructions

`next.config.ts` is configured with `output: 'standalone'`. The repository has no `public/` directory; app images are emitted into `.next/static` and copied by the postbuild step.

### Self-hosted Node / Container (Standalone)

1. **Provision Environment**: Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` before the build if accounts are needed, plus server runtime secrets (`OPENROUTER_API_KEY`, optional `NASA_API_KEY`) in the host's environment/secret manager. `SUPABASE_SERVICE_ROLE_KEY` is optional and unused by current routes. Never put server secrets in `NEXT_PUBLIC_*`.
2. **Apply Database Migrations and Auth URLs**: Run migrations `000001` through `000004` on the target Supabase project and configure the `/auth/callback` and `/auth/reset-password` redirect URLs as described above.
3. **Build**:
   ```bash
   npm ci
   npm run build
   ```
4. **Deploy the standalone output**: Ship the complete `.next/standalone/` directory (contains `server.js`, traced `node_modules`, `.next/static`, and `public/` if present). Launch with:
   ```bash
   node .next/standalone/server.js
   ```
   or `npm run start` from the repository root. From inside the standalone directory, `node server.js` is equivalent.
5. **Runtime settings**:
   - Set `PORT` (default `3000`; platforms such as Cloud Run provide `$PORT`) and `HOSTNAME` (default `0.0.0.0`).
   - Preserve the public `Host` and `X-Forwarded-Proto`/`X-Forwarded-Host` headers at any reverse proxy/load balancer so auth callback redirects stay on the public origin.
   - Allow outbound HTTPS egress to your Supabase project, `openrouter.ai`, and NASA API/media hosts. Keep the standalone `.next/cache` directory writable if Next Image Optimization runs.
   - Next.js copies `.env`/`.env.production` into `.next/standalone/` during build when present. For production artifacts, inject secrets via the hosting environment and remove copied env files from the artifact before distributing it (or keep the artifact private) so server credentials are not baked into image layers.
6. **Rate limiting**: No distributed rate limiter is configured; review [docs/rate-limiting.md](./docs/rate-limiting.md) before exposing public AI/auth endpoints at scale.

### Vercel

No `vercel.json` is required. Import the repository into Vercel with the Next.js framework preset and repo root as the root directory. Vercel runs `npm run build` and manages serverless/edge output and static assets from the Next.js build; do not run the standalone `node server.js` workflow there. Configure all environment variables in Project Settings before the build (especially `NEXT_PUBLIC_*`), and add the Vercel production domain (and any preview domains used for auth) to Supabase Auth redirect URLs. Vercel provides HTTPS/TLS; verify the app's security headers and CSP on the deployed domain.

### Hosting Security Verification

Headers declared in `next.config.ts` and `middleware.ts` are not proof they are active after deployment; verify them on the real host with `curl -I` or browser DevTools after deploying.

- **HTTPS/TLS and HSTS**: Terminate TLS at the hosting edge or reverse proxy with a valid certificate, redirect HTTP to HTTPS, and verify `Strict-Transport-Security` is present on HTTPS responses. Only enable `preload` if every subdomain is HTTPS-ready; do not expose the Node server directly over HTTP.
- **CSP and security headers**: Confirm `Content-Security-Policy` is present on HTML responses with a fresh per-request nonce and that production `script-src` has no `'unsafe-inline'` or `'unsafe-eval'` (the source `style-src` intentionally keeps `'unsafe-inline'` for React/Motion inline styles). Hosting/CDN layers must not overwrite CSP, strip `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, or `Permissions-Policy`, inject scripts, or cache HTML across requests because each response has a unique nonce. If you use a CDN, bypass HTML caching for app routes.
- **Image remote patterns**: `next.config.ts` permits remote images only over HTTPS from `**.supabase.co/storage/v1/object/public/**`, `images-assets.nasa.gov/**`, and `apod.nasa.gov/**`. Changing storage/NASA hosts requires updating `remotePatterns` plus the CSP allowlists (`lib/security/csp.ts` and `lib/security/media-hosts.ts`) and redeploying. Ensure `/_next/image` is forwarded to the Next server and the server can reach allowed remote hosts.
