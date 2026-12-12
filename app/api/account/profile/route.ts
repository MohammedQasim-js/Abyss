import { NextRequest, NextResponse } from 'next/server';
import { sanitizeSafeImageUrl, validateDisplayName } from '@/lib/supabase/config';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { supabase, user } = auth;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, display_name, avatar_url, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(error, 'Unable to load account profile right now.', 'profile:GET'),
      { status: 500 }
    );
  }

  return NextResponse.json({
    profile: data ?? {
      id: user.id,
      display_name: '',
      avatar_url: null,
      created_at: user.created_at,
    },
    email: user.email ?? null,
  });
}

export async function PATCH(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  let body: { display_name?: unknown; avatar_url?: unknown };
  try {
    body = (await req.json()) as { display_name?: unknown; avatar_url?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const updates: { id: string; display_name?: string; avatar_url?: string | null } = {
    id: auth.user.id,
  };

  if (body.display_name !== undefined) {
    const validated = validateDisplayName(body.display_name);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }
    updates.display_name = validated.value;
  }

  if (body.avatar_url !== undefined) {
    if (body.avatar_url === null || body.avatar_url === '') {
      updates.avatar_url = null;
    } else if (typeof body.avatar_url === 'string') {
      const safeUrl = sanitizeSafeImageUrl(body.avatar_url);
      if (!safeUrl) {
        return NextResponse.json({ error: 'Invalid avatar URL.' }, { status: 400 });
      }
      updates.avatar_url = safeUrl;
    } else {
      return NextResponse.json({ error: 'Invalid avatar URL.' }, { status: 400 });
    }
  }

  const { data, error } = await auth.supabase
    .from('profiles')
    .upsert(updates, { onConflict: 'id' })
    .select('id, display_name, avatar_url, created_at')
    .single();

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(error, 'Unable to save profile updates right now.', 'profile:PATCH'),
      { status: 500 }
    );
  }

  return NextResponse.json({ profile: data });
}
