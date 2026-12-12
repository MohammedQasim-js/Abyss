import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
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
  const origin = req.headers.get('origin');
  if (!origin) return null;

  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!host) return null;

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host !== host) {
      return NextResponse.json(
        { error: 'Cross-origin request rejected.', code: 'FORBIDDEN_ORIGIN' },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: 'Invalid request origin.', code: 'FORBIDDEN_ORIGIN' },
      { status: 403 }
    );
  }

  return null;
}

interface PostgrestErrorLike {
  code?: unknown;
  message?: unknown;
  hint?: unknown;
  details?: unknown;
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

  console.error(`[ABYSS Supabase:${contextLabel}]`, { code, message, hint });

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
