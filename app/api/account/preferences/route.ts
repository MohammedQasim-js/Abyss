import { NextRequest, NextResponse } from 'next/server';
import { sanitizeSettings, type AbyssSettings } from '@/lib/settings';
import {
  mapPreferencesRowToSettings,
  mapSettingsToPreferencesRow,
  type DbUserPreferencesRow,
} from '@/lib/supabase/progress-sync';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('user_preferences')
    .select(
      'user_id, preferred_difficulty, preferred_theme, distance_unit, sidebar_collapsed, reduced_motion, show_citations, updated_at'
    )
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(
        error,
        'Unable to load learning preferences right now.',
        'preferences:GET'
      ),
      { status: 500 }
    );
  }

  return NextResponse.json({
    preferences: mapPreferencesRowToSettings((data as DbUserPreferencesRow | null) ?? null),
  });
}

export async function PATCH(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  let body: Partial<AbyssSettings>;
  try {
    body = (await req.json()) as Partial<AbyssSettings>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const sanitized = sanitizeSettings(body);
  const row = mapSettingsToPreferencesRow(auth.user.id, sanitized);

  const { data, error } = await auth.supabase
    .from('user_preferences')
    .upsert(row, { onConflict: 'user_id' })
    .select(
      'user_id, preferred_difficulty, preferred_theme, distance_unit, sidebar_collapsed, reduced_motion, show_citations, updated_at'
    )
    .single();

  if (error) {
    return NextResponse.json(
      formatSupabaseDbError(
        error,
        'Unable to save learning preferences right now.',
        'preferences:PATCH'
      ),
      { status: 500 }
    );
  }

  return NextResponse.json({
    preferences: mapPreferencesRowToSettings(data as DbUserPreferencesRow),
  });
}
