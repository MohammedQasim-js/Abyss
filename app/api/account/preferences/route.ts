import { NextRequest, NextResponse } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import { sanitizeSettings } from '@/lib/settings';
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
import { validatePreferencesPatchPayload } from '@/lib/validation/settings';

const PREFERENCES_COLUMNS =
  'user_id, preferred_difficulty, preferred_theme, distance_unit, sidebar_collapsed, reduced_motion, show_citations, updated_at';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from('user_preferences')
    .select(PREFERENCES_COLUMNS)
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

  const parsedBody = await readBoundedJsonBody(req);
  if (!parsedBody.ok) {
    return NextResponse.json(
      {
        error:
          parsedBody.status === 400 ? 'Invalid JSON payload.' : parsedBody.error,
      },
      { status: parsedBody.status }
    );
  }
  const validated = validatePreferencesPatchPayload(parsedBody.value);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  // Merge the validated partial patch onto the stored row so omitted fields
  // keep their persisted values instead of silently resetting to defaults.
  const existingResult = await auth.supabase
    .from('user_preferences')
    .select(PREFERENCES_COLUMNS)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (existingResult.error) {
    return NextResponse.json(
      formatSupabaseDbError(
        existingResult.error,
        'Unable to save learning preferences right now.',
        'preferences:PATCH'
      ),
      { status: 500 }
    );
  }

  const existing = mapPreferencesRowToSettings(
    (existingResult.data as DbUserPreferencesRow | null) ?? null
  );
  const merged = sanitizeSettings({ ...existing, ...validated.data });
  const row = mapSettingsToPreferencesRow(auth.user.id, merged);

  const { data, error } = await auth.supabase
    .from('user_preferences')
    .upsert(row, { onConflict: 'user_id' })
    .select(PREFERENCES_COLUMNS)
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
