import { NextRequest, NextResponse } from 'next/server';
import { sanitizeRedirectPath } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Handles Supabase PKCE auth callbacks (email confirmation, magic link, password recovery).
 * Enforces safe relative redirect paths to prevent open-redirect attacks.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const nextPath = sanitizeRedirectPath(url.searchParams.get('next'), '/settings');

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/auth?error=not_configured', url.origin));
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL('/auth?error=callback_failed', url.origin));
    }
  }

  return NextResponse.redirect(new URL(nextPath, url.origin));
}
