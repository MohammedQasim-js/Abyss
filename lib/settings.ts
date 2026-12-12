import type { LearningDifficulty } from '@/lib/types';

export type AbyssTheme = 'abyss-dark' | 'midnight-indigo';

export interface AbyssSettings {
  sidebarCollapsed: boolean;
  reducedMotion: boolean;
  distanceUnit: 'astronomical' | 'metric';
  showCitations: boolean;
  observerName: string;
  learningDifficulty: LearningDifficulty;
  preferredTheme: AbyssTheme;
}

export const SETTINGS_STORAGE_KEY = 'abyss_observatory_settings_v1';

export const DEFAULT_SETTINGS: AbyssSettings = {
  sidebarCollapsed: false,
  reducedMotion: false,
  distanceUnit: 'astronomical',
  showCitations: true,
  observerName: '',
  learningDifficulty: 'Intermediate',
  preferredTheme: 'abyss-dark',
};

export function sanitizeSettings(raw: Partial<AbyssSettings> | null | undefined): AbyssSettings {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_SETTINGS;
  }
  return {
    sidebarCollapsed:
      typeof raw.sidebarCollapsed === 'boolean'
        ? raw.sidebarCollapsed
        : DEFAULT_SETTINGS.sidebarCollapsed,
    reducedMotion:
      typeof raw.reducedMotion === 'boolean'
        ? raw.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
    distanceUnit:
      raw.distanceUnit === 'metric' || raw.distanceUnit === 'astronomical'
        ? raw.distanceUnit
        : DEFAULT_SETTINGS.distanceUnit,
    showCitations:
      typeof raw.showCitations === 'boolean'
        ? raw.showCitations
        : DEFAULT_SETTINGS.showCitations,
    observerName:
      typeof raw.observerName === 'string'
        ? raw.observerName.slice(0, 60)
        : DEFAULT_SETTINGS.observerName,
    learningDifficulty:
      raw.learningDifficulty === 'Beginner' ||
      raw.learningDifficulty === 'Intermediate' ||
      raw.learningDifficulty === 'Advanced'
        ? raw.learningDifficulty
        : DEFAULT_SETTINGS.learningDifficulty,
    preferredTheme:
      raw.preferredTheme === 'abyss-dark' || raw.preferredTheme === 'midnight-indigo'
        ? raw.preferredTheme
        : DEFAULT_SETTINGS.preferredTheme,
  };
}

export function loadSettingsFromStorage(): AbyssSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return sanitizeSettings(JSON.parse(raw) as Partial<AbyssSettings>);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings: AbyssSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
