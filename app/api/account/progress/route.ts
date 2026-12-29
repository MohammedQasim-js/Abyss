import { NextRequest, NextResponse } from 'next/server';
import { readBoundedJsonBody } from '@/lib/http/bounded-json';
import { loadCloudProgress, persistCloudProgress } from '@/lib/supabase/progress-store';
import { createEmptyCloudProgress } from '@/lib/supabase/progress-sync';
import {
  formatSupabaseDbError,
  requireAuthenticatedUser,
  verifySameOriginRequest,
} from '@/lib/supabase/server';
import { validateProgressPutPayload } from '@/lib/validation/progress';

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
  const validated = validateProgressPutPayload(parsedBody.value);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  const normalized = validated.data;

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
