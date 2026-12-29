# Rate Limiting Plan

## Assessment

No shared rate-limiting provider is currently configured in the repository:

- `package.json` has no Redis, Upstash, or other distributed limiter dependency.
- `.env.example` and the configured environment contain no rate-limit provider credentials or settings.
- The only existing limits are:
  - Upstream OpenRouter `429` retries inside the server AI client (bounded exponential backoff).
  - NASA response caching to reduce upstream API calls.
  - Supabase Auth's own server-side abuse limits for direct browser-to-Supabase sign-in, sign-up, and password-reset calls (these limits are managed in the Supabase dashboard, not in this app).
- An in-memory limiter is not acceptable for production because serverless and multi-instance deployments do not share memory.

## Recommended Provider

Use **Upstash Redis** with `@upstash/ratelimit` (HTTP/REST-based, works from serverless/edge deployments and from Node/Cloud Run instances). Configure a single global Redis database and use sliding-window or token-bucket limiters per endpoint key.

If the app is hosted on Vercel, Vercel Firewall can also provide coarse edge abuse protection; if hosted on Google Cloud Run, Cloud Armor can provide IP-based edge protection. Those edge controls complement, but do not replace, per-user/application rate limiting.

## Required Environment Variables

Set these as server-only secrets in the deployment platform (never `NEXT_PUBLIC_`, never commit them):

| Variable | Required | Purpose |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Yes, once implemented | Upstash Redis REST endpoint. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes, once implemented | Upstash Redis REST bearer token. |
| `RATE_LIMIT_HASH_SECRET` | Recommended | Secret salt used to pseudonymize client IP identifiers before they are used as Redis keys. |

No production limiter code or env vars were added in CHUNK 4 because the provider is not provisioned. When implementing, add a server-only module such as `lib/security/rate-limit.ts`; never import it from client components.

## Per-Endpoint Limits

Limits are starting points intended to stop abuse without blocking normal learning sessions. Tune them after observing real traffic.

| Endpoint(s) | Key | Suggested limit | Notes |
| --- | --- | --- | --- |
| `POST /api/ai/chat` and `/api/companion` | Verified user ID when signed in, otherwise salted client IP hash | 15 requests / 5 minutes per user; 10 requests / 5 minutes per IP for guests | Expensive upstream model call; retain existing upstream `429` backoff. |
| `GET /api/ai/chat` and `/api/companion` | Salted client IP hash | 120 requests / minute | Low-cost status endpoint. |
| `GET /api/nasa/apod` | Salted client IP hash | 60 requests / minute | Responses are cached; avoid throttling legitimate page refreshes. |
| `GET /api/nasa/exoplanets` | Salted client IP hash | 60 requests / minute | Host/limit parameters are strictly validated. |
| `GET /api/nasa/media` | Salted client IP hash | 60 requests / minute | Responses are cached. |
| `GET /api/account/*` | Verified user ID | 120 requests / minute | Read-only account data. |
| `PUT/PATCH/POST/DELETE /api/account/*` | Verified user ID | 60 requests / minute | Covers progress, preferences, profile, and chat writes. |
| `POST /api/account/avatar` | Verified user ID | 12 uploads / 10 minutes | Multipart body is bounded to 2 MB before parsing. |
| `/api/account/chat-sessions/[id]` message appends | Verified user ID | 60 requests / minute | Existing payload cap is 4 messages per append. |
| `GET /api/auth/status` | Salted client IP hash | 120 requests / minute | No session data returned beyond authenticated boolean. |
| `GET /auth/callback` | Salted client IP hash | 30 requests / minute | Prevents callback-code brute-force attempts. |
| Supabase Auth sign-in / sign-up / password reset (browser-to-Supabase) | Supabase project limits | Configure in Supabase Dashboard → Authentication → Rate Limits and enable CAPTCHA if exposed publicly | Application code does not proxy these calls; configure the provider directly. |

When both user and IP keys are available, enforce the user key for authenticated traffic and fall back to the salted IP key for guests. Do not use an unverified user-supplied header as a user identifier.

## Response and Retry Behavior

For every limited endpoint return HTTP **429 Too Many Requests** with a JSON error matching the endpoint's existing envelope and rate-limit headers:

- `Retry-After: <seconds>` (rounded up, minimum 1 second).
- `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` (provider values when available).
- `Cache-Control: no-store` on the 429 response; never cache a 429 in a CDN or browser.

Error envelopes must preserve existing contracts:

- AI route: `{ "code": "RATE_LIMITED", "error": "Too many requests. Please wait a moment and try again.", "retryable": true }`
- Account/auth/NASA routes: `{ "error": "Too many requests. Please wait a moment and try again." }`
- Avatar route uses the same `{ "error": ... }` shape; its existing 400/413 validation responses are unchanged.

Retry behavior:

- Clients must honor `Retry-After` and must not immediately loop on 429.
- The AI client may retry at most once after the `Retry-After` delay with jitter, or simply surface the existing retry UI; do not add unbounded automatic retries.
- The server-side AI upstream retry logic remains bounded and must not multiply with limiter retries beyond the existing cap.
- If the Upstash service is temporarily unreachable, fail open for the request (allow it), log a sanitized server-side error, and alert; do not fall back to a per-instance in-memory limiter as a production guarantee. Upstream provider limits and caching remain the backstop.

## Deployment Steps

1. Create an Upstash Redis database in the same primary region as the deployment.
2. Add `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and `RATE_LIMIT_HASH_SECRET` to the hosting platform's server secret manager for all environments; never expose them via `NEXT_PUBLIC_*`.
3. Add `@upstash/ratelimit` and `@upstash/redis` dependencies and create a server-only limiter helper with one limiter instance per endpoint policy and consistent key prefixes (`abyss:<env>:<endpoint>:<key>`).
4. Apply the helper to the App Router route handlers listed above. Put account limits after `requireAuthenticatedUser()` so keys use the verified user ID. Apply NASA and AI limits before expensive upstream work; after authentication where possible.
5. Verify 429 status, `Retry-After`, `X-RateLimit-*`, `no-store` cache behavior, and error envelopes with mocked limiter tests, then with a staging load check.
6. Enable Upstash analytics/alerts and hosting edge protections (Vercel Firewall or Cloud Armor) as an outer layer; monitor 429 rates and adjust thresholds if legitimate learners are affected.
7. Do not commit any provider tokens or `.env` files.
