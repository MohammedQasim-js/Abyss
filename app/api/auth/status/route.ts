import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Reports whether Supabase auth is configured and whether the current request has a verified session.
 * Never returns secret keys or sensitive credentials.
 */
export async function GET() {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      configured: false,
      authenticated: false,
      provider: 'supabase',
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      authenticated: false,
      provider: 'supabase',
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return NextResponse.json({
    configured: true,
    authenticated: Boolean(user),
    provider: 'supabase',
  });
}
