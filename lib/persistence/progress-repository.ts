import {
  DEFAULT_PROGRESS,
  STORAGE_KEY,
  normalizeLearningProgress,
} from '@/lib/storage';
import { createEmptyCloudProgress } from '@/lib/supabase/progress-sync';
import type { LearningProgress } from '@/lib/types';

export interface ProgressLoadResult {
  ok: boolean;
  progress: LearningProgress;
}

/**
 * Persistence contract for ABYSS learning progress.
 * Swaps cleanly between guest local browser storage and authenticated
 * Supabase PostgreSQL storage without altering UI components.
 */
export interface ProgressRepository {
  readonly providerName: 'local-storage' | 'supabase';
  load(): Promise<ProgressLoadResult>;
  save(progress: LearningProgress): Promise<boolean>;
  reset(): Promise<boolean>;
}

export class LocalStorageProgressRepository implements ProgressRepository {
  readonly providerName = 'local-storage' as const;
  private readonly storageKey: string;

  constructor(storageKey: string = STORAGE_KEY) {
    this.storageKey = storageKey;
  }

  async load(): Promise<ProgressLoadResult> {
    if (typeof window === 'undefined') {
      return { ok: false, progress: DEFAULT_PROGRESS };
    }
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return { ok: true, progress: DEFAULT_PROGRESS };
      const parsed = JSON.parse(raw) as Partial<LearningProgress>;
      return { ok: true, progress: normalizeLearningProgress(parsed) };
    } catch {
      return { ok: false, progress: DEFAULT_PROGRESS };
    }
  }

  async save(progress: LearningProgress): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(progress));
      return true;
    } catch {
      // Ignore storage quota / private browsing errors gracefully
      return false;
    }
  }

  async reset(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(DEFAULT_PROGRESS));
      return true;
    } catch {
      // Ignore storage errors gracefully
      return false;
    }
  }
}

export class SupabaseProgressRepository implements ProgressRepository {
  readonly providerName = 'supabase' as const;
  private readonly fetchImpl: typeof fetch;

  constructor(fetchImpl?: typeof fetch) {
    this.fetchImpl =
      fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
  }

  async load(): Promise<ProgressLoadResult> {
    try {
      const res = await this.fetchImpl('/api/account/progress', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) {
        return { ok: false, progress: createEmptyCloudProgress() };
      }
      let data: { progress?: unknown };
      try {
        data = (await res.json()) as { progress?: unknown };
      } catch {
        return { ok: false, progress: createEmptyCloudProgress() };
      }
      if (
        !data ||
        !data.progress ||
        typeof data.progress !== 'object' ||
        Array.isArray(data.progress)
      ) {
        return { ok: false, progress: createEmptyCloudProgress() };
      }
      return {
        ok: true,
        progress: normalizeLearningProgress(
          data.progress as Partial<LearningProgress>
        ),
      };
    } catch {
      return { ok: false, progress: createEmptyCloudProgress() };
    }
  }

  async save(progress: LearningProgress): Promise<boolean> {
    try {
      const res = await this.fetchImpl('/api/account/progress', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress }),
      });
      return res.ok;
    } catch {
      // Ignore transient offline errors; next state mutation retries sync
      return false;
    }
  }

  async reset(): Promise<boolean> {
    try {
      const res = await this.fetchImpl('/api/account/progress', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      return res.ok;
    } catch {
      // Ignore transient network errors gracefully
      return false;
    }
  }
}

export function createProgressRepository(
  mode: 'local-storage' | 'supabase' = 'local-storage',
  options?: { fetchImpl?: typeof fetch }
): ProgressRepository {
  if (mode === 'supabase') {
    return new SupabaseProgressRepository(options?.fetchImpl);
  }
  return new LocalStorageProgressRepository(STORAGE_KEY);
}
