import {
  DEFAULT_PROGRESS,
  STORAGE_KEY,
  normalizeLearningProgress,
} from '@/lib/storage';
import { createEmptyCloudProgress } from '@/lib/supabase/progress-sync';
import type { LearningProgress } from '@/lib/types';

/**
 * Persistence contract for ABYSS learning progress.
 * Swaps cleanly between guest local browser storage and authenticated
 * Supabase PostgreSQL storage without altering UI components.
 */
export interface ProgressRepository {
  readonly providerName: 'local-storage' | 'supabase';
  load(): Promise<LearningProgress>;
  save(progress: LearningProgress): Promise<void>;
  reset(): Promise<void>;
}

export class LocalStorageProgressRepository implements ProgressRepository {
  readonly providerName = 'local-storage' as const;
  private readonly storageKey: string;

  constructor(storageKey: string = STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  async load(): Promise<LearningProgress> {
    if (typeof window === 'undefined') {
      return DEFAULT_PROGRESS;
    }
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<LearningProgress>;
      return normalizeLearningProgress(parsed);
    } catch {
      return DEFAULT_PROGRESS;
    }
  }

  async save(progress: LearningProgress): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / private browsing errors gracefully
    }
  }

  async reset(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(DEFAULT_PROGRESS));
    } catch {
      // Ignore storage errors gracefully
    }
  }
}

export class SupabaseProgressRepository implements ProgressRepository {
  readonly providerName = 'supabase' as const;

  async load(): Promise<LearningProgress> {
    try {
      const res = await fetch('/api/account/progress', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        return createEmptyCloudProgress();
      }
      const data = (await res.json()) as { progress?: Partial<LearningProgress> };
      return normalizeLearningProgress(data.progress ?? createEmptyCloudProgress());
    } catch {
      return createEmptyCloudProgress();
    }
  }

  async save(progress: LearningProgress): Promise<void> {
    try {
      await fetch('/api/account/progress', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress }),
      });
    } catch {
      // Ignore transient offline errors; next state mutation retries sync
    }
  }

  async reset(): Promise<void> {
    try {
      await fetch('/api/account/progress', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
    } catch {
      // Ignore transient network errors gracefully
    }
  }
}

export function createProgressRepository(
  mode: 'local-storage' | 'supabase' = 'local-storage'
): ProgressRepository {
  if (mode === 'supabase') {
    return new SupabaseProgressRepository();
  }
  return new LocalStorageProgressRepository(STORAGE_KEY);
}
