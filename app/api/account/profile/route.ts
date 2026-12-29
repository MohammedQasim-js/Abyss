import { NextRequest, NextResponse } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import {
  getSupabasePublicConfig,
  sanitizeOwnedAvatarUrl,
} from '@/lib/supabase/config';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import { validateProfilePatchPayload } from '@/lib/validation/profile';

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

  const parsedBody = await readBoundedJsonBody(req);
  if (!parsedBody.ok) {
    return NextResponse.json(
      {
        error:
          parsedBody.status === 400 ? 'Invalid JSON body.' : parsedBody.error,
      },
      { status: parsedBody.status }
    );
  }
  const validated = validateProfilePatchPayload(parsedBody.value);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const updates: { id: string; display_name?: string; avatar_url?: string | null } = {
    id: auth.user.id,
  };

  if (validated.data.display_name !== undefined) {
    updates.display_name = validated.data.display_name;
  }

  if (validated.data.avatar_url !== undefined) {
    if (validated.data.avatar_url === null) {
      updates.avatar_url = null;
    } else {
      const config = getSupabasePublicConfig();
      const safeUrl = config
        ? sanitizeOwnedAvatarUrl(validated.data.avatar_url, auth.user.id, config.url)
        : null;
      if (!safeUrl) {
        return NextResponse.json(
          { error: 'Avatar URL must point to your own ABYSS avatar upload.' },
          { status: 400 }
        );
      }
      updates.avatar_url = safeUrl;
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
