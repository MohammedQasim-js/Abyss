import { NextRequest, NextResponse } from 'next/server';
import { normalizeLearningProgress } from '@/lib/storage';
import { loadCloudProgress, persistCloudProgress } from '@/lib/supabase/progress-store';
import { mergeGuestProgressWithCloud } from '@/lib/supabase/progress-sync';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import type { LearningProgress } from '@/lib/types';

/**
 * Non-destructively merges local guest browser progress into the authenticated user's
 * Supabase PostgreSQL progress tables without losing existing cloud completions or scores.
 */
export async function POST(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  let body: { guestProgress?: Partial<LearningProgress> };
  try {
    body = (await req.json()) as { guestProgress?: Partial<LearningProgress> };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!body.guestProgress || typeof body.guestProgress !== 'object') {
    return NextResponse.json({ error: 'Missing guestProgress payload.' }, { status: 400 });
  }

  try {
    const cloudProgress = await loadCloudProgress(auth.supabase, auth.user.id);
    const guestNormalized = normalizeLearningProgress(body.guestProgress);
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
