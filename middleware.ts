import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import {
  CSP_HEADER,
  CSP_NONCE_HEADER,
  buildContentSecurityPolicy,
  createCspNonce,
} from '@/lib/security/csp';
import { getSupabasePublicConfig } from '@/lib/supabase/config';

const NO_STORE_API_PREFIXES = [
  '/api/account',
  '/api/auth',
  '/api/ai',
  '/api/companion',
] as const;

export function isNoStoreApiPath(pathname: string): boolean {
  return NO_STORE_API_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Applies a per-request nonce-based Content-Security-Policy to every document
 * and API response, and refreshes Supabase SSR auth cookies when configured.
 * CSP is always enforced, even when Supabase env vars are not set.
 */
export async function middleware(request: NextRequest) {
  const nonce = createCspNonce();
  const contentSecurityPolicy = buildContentSecurityPolicy({
    nonce,
    isDev: process.env.NODE_ENV !== 'production',
  });

  // Next.js reads the nonce from the request Content-Security-Policy header
  // and applies it to its own framework and hydration scripts.
  const buildRequestHeaders = () => {
    const headers = new Headers(request.headers);
    headers.set(CSP_NONCE_HEADER, nonce);
    headers.set(CSP_HEADER, contentSecurityPolicy);
    return headers;
  };

  const createResponse = () => {
    const nextResponse = NextResponse.next({
      request: { headers: buildRequestHeaders() },
    });
    nextResponse.headers.set(CSP_HEADER, contentSecurityPolicy);
    if (isNoStoreApiPath(request.nextUrl.pathname)) {
      nextResponse.headers.set('Cache-Control', 'no-store');
    }
    return nextResponse;
  };

  let response = createResponse();
  const pendingCookies = new Map<
    string,
    { name: string; value: string; options?: Parameters<typeof response.cookies.set>[2] }
  >();

  const config = getSupabasePublicConfig();
  if (!config) {
    return response;
  }

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        // Accumulate every cookie the Supabase client writes so recreating the
        // response for a later auth event cannot drop an earlier Set-Cookie.
        for (const { name, value, options } of cookiesToSet) {
          const key = `${name}|${options?.domain ?? ''}|${options?.path ?? ''}`;
          pendingCookies.set(key, { name, value, options });
        }
        // Recreate the forwarded request/response so refreshed cookies are
        // applied, while preserving the CSP header on the response.
        response = createResponse();
        for (const cookie of pendingCookies.values()) {
          response.cookies.set(cookie.name, cookie.value, cookie.options);
        }
      },
    },
  });

  try {
    await supabase.auth.getUser();
  } catch {
    // A transient auth network failure must not block public guest pages;
    // API routes still verify sessions server-side before data access.
  }
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|audio/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
