import { NextRequest, NextResponse } from 'next/server';
import { normalizeLearningProgress } from '@/lib/storage';
import { loadCloudProgress, persistCloudProgress } from '@/lib/supabase/progress-store';
import { createEmptyCloudProgress } from '@/lib/supabase/progress-sync';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import type { LearningProgress } from '@/lib/types';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  try {
    const progress = await loadCloudProgress(auth.supabase, auth.user.id);
    return NextResponse.json({ progress });
  } catch (err) {
    return NextResponse.json(
      formatSupabaseDbError(
        err,
        'Unable to load your saved progress from Supabase.',
        'progress:GET'
      ),
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  let body: { progress?: Partial<LearningProgress> };
  try {
    body = (await req.json()) as { progress?: Partial<LearningProgress> };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (!body.progress || typeof body.progress !== 'object') {
    return NextResponse.json({ error: 'Missing progress object.' }, { status: 400 });
  }

  const normalized = normalizeLearningProgress(body.progress);

  try {
    await persistCloudProgress(auth.supabase, auth.user.id, normalized);
    return NextResponse.json({ ok: true, progress: normalized });
  } catch (err) {
    return NextResponse.json(
      formatSupabaseDbError(err, 'Unable to persist progress to Supabase.', 'progress:PUT'),
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const originError = verifySameOriginRequest(req);
  if (originError) return originError;

  const auth = await requireAuthenticatedUser();
  if (!auth.ok) return auth.response;

  try {
    const [pRes, jRes, qRes] = await Promise.all([
      auth.supabase.from('user_progress').delete().eq('user_id', auth.user.id),
      auth.supabase.from('journey_sessions').delete().eq('user_id', auth.user.id),
      auth.supabase.from('quiz_attempts').delete().eq('user_id', auth.user.id),
    ]);
    const deleteError = pRes.error || jRes.error || qRes.error;
    if (deleteError) throw deleteError;
    return NextResponse.json({ ok: true, progress: createEmptyCloudProgress() });
  } catch (err) {
    return NextResponse.json(
      formatSupabaseDbError(err, 'Unable to reset cloud progress right now.', 'progress:DELETE'),
      { status: 500 }
    );
  }
}
