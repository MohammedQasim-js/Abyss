import type { SupabaseClient } from '@supabase/supabase-js';
import {
  mapDbRowsToLearningProgress,
  mapLearningProgressToDbRows,
  type DbJourneySessionRow,
  type DbQuizAttemptRow,
  type DbUserProgressRow,
} from '@/lib/supabase/progress-sync';
import type { LearningProgress } from '@/lib/types';

/**
 * Loads an authenticated user's relational progress across user_progress,
 * journey_sessions, and quiz_attempts under Row Level Security.
 */
export async function loadCloudProgress(
  supabase: SupabaseClient,
  userId: string
): Promise<LearningProgress> {
  const [progressRes, journeysRes, quizRes] = await Promise.all([
    supabase
      .from('user_progress')
      .select(
        'user_id, completed_lesson_ids, recently_viewed_lesson_ids, explored_object_ids, bookmarked_object_ids, completed_chapter_ids, simulations_run_count, last_active_module, updated_at'
      )
      .eq('user_id', userId)
      .maybeSingle(),
    supabase
      .from('journey_sessions')
      .select(
        'id, user_id, journey_id, current_step, completed, paused, completed_chapter_ids, updated_at'
      )
      .eq('user_id', userId),
    supabase
      .from('quiz_attempts')
      .select(
        'id, user_id, quiz_id, quiz_kind, quiz_title, score, total_questions, client_attempt_id, completed_at'
      )
      .eq('user_id', userId)
      .order('completed_at', { ascending: false })
      .limit(30),
  ]);

  if (progressRes.error) throw progressRes.error;
  if (journeysRes.error) throw journeysRes.error;
  if (quizRes.error) throw quizRes.error;

  return mapDbRowsToLearningProgress({
    progressRow: (progressRes.data as DbUserProgressRow | null) ?? null,
    journeyRows: (journeysRes.data as DbJourneySessionRow[] | null) ?? [],
    quizRows: (quizRes.data as DbQuizAttemptRow[] | null) ?? [],
  });
}

/**
 * Persists an authenticated user's LearningProgress across user_progress,
 * journey_sessions, and quiz_attempts under Row Level Security.
 */
export async function persistCloudProgress(
  supabase: SupabaseClient,
  userId: string,
  progress: LearningProgress
): Promise<void> {
  const { progressRow, journeyRows, quizRows } = mapLearningProgressToDbRows(userId, progress);

  const { error: progressError } = await supabase
    .from('user_progress')
    .upsert(progressRow, { onConflict: 'user_id' });

  if (progressError) throw progressError;

  if (journeyRows.length > 0) {
    const { error: journeyError } = await supabase
      .from('journey_sessions')
      .upsert(journeyRows, { onConflict: 'user_id,journey_id' });
    if (journeyError) throw journeyError;
  }

  if (quizRows.length > 0) {
    const { error: quizError } = await supabase
      .from('quiz_attempts')
      .upsert(quizRows, { onConflict: 'user_id,client_attempt_id', ignoreDuplicates: true });
    if (quizError) throw quizError;
  }
}
