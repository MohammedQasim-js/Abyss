import { NextRequest, NextResponse } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import { loadCloudProgress, persistCloudProgress } from '@/lib/supabase/progress-store';
import { mergeGuestProgressWithCloud } from '@/lib/supabase/progress-sync';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import { validateProgressMigratePayload } from '@/lib/validation/progress';

/**
 * Non-destructively merges local guest browser progress into the authenticated user's
 * Supabase PostgreSQL progress tables without losing existing cloud completions or scores.
 */
export async function POST(req: NextRequest) {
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
  const validated = validateProgressMigratePayload(parsedBody.value);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  try {
    const cloudProgress = await loadCloudProgress(auth.supabase, auth.user.id);
    const guestNormalized = validated.data;
    const merged = mergeGuestProgressWithCloud(cloudProgress, guestNormalized);

    await persistCloudProgress(auth.supabase, auth.user.id, merged);

    return NextResponse.json({
      ok: true,
      progress: merged,
    });
  } catch (err) {
    return NextResponse.json(
      formatSupabaseDbError(
        err,
        'Unable to migrate guest progress to Supabase right now.',
        'progress:migrate'
      ),
      { status: 500 }
    );
  }
}
