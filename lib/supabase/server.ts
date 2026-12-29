import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { verifySameOriginHeaders } from '@/lib/http/same-origin';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

/**
 * Creates a request-scoped Supabase SSR client bound to Next.js cookies.
 * Uses only the anon key so Postgres Row Level Security (RLS) is always enforced.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const config = getSupabasePublicConfig();
  if (!config) return null;

  const cookieStore = await cookies();
  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Safe to ignore when called from read-only Server Components
        }
      },
    },
  });
}

export type AuthGuardResult =
  | { ok: true; supabase: SupabaseClient; user: User }
  | { ok: false; response: NextResponse };

/**
 * Verifies authentication server-side using supabase.auth.getUser().
 * Returns 503 when Supabase is unconfigured and 401 when unauthenticated.
 */
export async function requireAuthenticatedUser(): Promise<AuthGuardResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            'Supabase is not configured in this environment. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable cloud accounts.',
          code: 'SUPABASE_NOT_CONFIGURED',
        },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: 'Authentication required. Please sign in to access your ABYSS account.',
          code: 'UNAUTHORIZED',
        },
        { status: 401 }
      ),
    };
  }

  return { ok: true, supabase, user };
}

/**
 * Basic same-origin check for state-changing cookie-authenticated API routes.
 */
export function verifySameOriginRequest(req: NextRequest): NextResponse | null {
  const result = verifySameOriginHeaders(req.headers);
  if (result.ok) return null;
  return NextResponse.json(
    { error: result.error, code: 'FORBIDDEN_ORIGIN' },
    { status: 403 }
  );
}

interface PostgrestErrorLike {
  code?: unknown;
  message?: unknown;
  hint?: unknown;
  details?: unknown;
}

const MAX_LOG_FIELD_LENGTH = 400;
const LOG_BEARER_PATTERN = /\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi;
const LOG_JWT_PATTERN = /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;
const LOG_SECRET_ASSIGNMENT_PATTERN =
  /\b(api[_-]?key|service[_-]?role[_-]?key|access[_-]?token|refresh[_-]?token|token|secret|password|authorization)\s*[:=]\s*(?:Bearer\s+)?(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi;
const LOG_EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

function sanitizeLogField(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  let cleaned = value.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim();
  if (!cleaned) return undefined;
  cleaned = cleaned
    .replace(LOG_BEARER_PATTERN, 'Bearer [REDACTED]')
    .replace(LOG_JWT_PATTERN, '[REDACTED_JWT]')
    .replace(LOG_SECRET_ASSIGNMENT_PATTERN, (_match, key: string) => `${key}=[REDACTED]`)
    .replace(LOG_EMAIL_PATTERN, '[REDACTED_EMAIL]');
  if (!cleaned) return undefined;
  return cleaned.length > MAX_LOG_FIELD_LENGTH
    ? `${cleaned.slice(0, MAX_LOG_FIELD_LENGTH)}...`
    : cleaned;
}

/**
 * Logs Supabase/PostgREST errors server-side and maps known schema/permission
 * codes to actionable messages without exposing secrets or raw SQL.
 */
export function formatSupabaseDbError(
  error: unknown,
  fallbackMessage: string,
  contextLabel: string
): { error: string; code?: string } {
  const err = (error && typeof error === 'object' ? error : {}) as PostgrestErrorLike;
  const code = typeof err.code === 'string' ? err.code : undefined;
  const message = typeof err.message === 'string' ? err.message : undefined;
  const hint = typeof err.hint === 'string' ? err.hint : undefined;

  console.error(`[ABYSS Supabase:${contextLabel}]`, {
    code: sanitizeLogField(code),
    message: sanitizeLogField(message),
    hint: sanitizeLogField(hint),
  });

  if (code === '42501') {
    return {
      code: 'SUPABASE_PERMISSION_DENIED',
      error:
        'Supabase table permission denied (42501). Run supabase/migrations/20261212000004_grant_table_privileges.sql in the Supabase SQL Editor.',
    };
  }
  if (code === '42P01' || code === 'PGRST205') {
    return {
      code: 'SUPABASE_SCHEMA_MISSING',
      error:
        'Supabase schema tables are missing. Run the migrations in supabase/migrations/ in order.',
    };
  }
  if (code === '42703' || code === 'PGRST204') {
    return {
      code: 'SUPABASE_SCHEMA_OUTDATED',
      error:
        'Supabase schema is missing an expected column. Run the latest migrations in supabase/migrations/.',
    };
  }

  return { error: fallbackMessage };
}
