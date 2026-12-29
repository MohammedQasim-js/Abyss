'use client';

import * as React from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  DEFAULT_PROGRESS,
  incrementSimulationsRun,
  loadProgressFromStorage,
  recordChapterCompleted,
  recordJourneyCompleted,
  recordJourneyStageState,
  recordLessonCompleted,
  recordLessonViewed,
  recordObjectExplored,
  recordQuizResult,
  saveProgressToStorage,
  toggleBookmarkObject,
} from '@/lib/storage';
import {
  createProgressRepository,
  type ProgressRepository,
} from '@/lib/persistence/progress-repository';
import {
  DEFAULT_SETTINGS,
  loadSettingsFromStorage,
  sanitizeSettings,
  saveSettingsToStorage,
  type AbyssSettings,
} from '@/lib/settings';
import {
  DEFAULT_ABYSS_SUGGESTED_PROMPTS,
  OPENROUTER_PRIMARY_MODEL,
} from '@/lib/ai/abyss-ai';
import {
  buildChatHistory,
  createChatRequestGate,
  persistChatTurn,
  requestChatCompletion,
} from '@/lib/ai/chat-client';
import {
  createEmptyCloudProgress,
  hasMigratableGuestProgress,
  summarizeGuestProgress,
  type GuestMigrationSummary,
} from '@/lib/supabase/progress-sync';
import type {
  CompanionContextPayload,
  CompanionMessage,
  LearningDifficulty,
  LearningProgress,
} from '@/lib/types';

export interface CompanionErrorState {
  message: string;
  code?: string;
  retryable?: boolean;
  setupHint?: string;
  demoAvailable?: boolean;
}

export interface CompanionServiceStatus {
  configured: boolean | null;
  model: string;
  demoAvailable: boolean;
}

export interface SavedChatSessionSummary {
  id: string;
  title: string;
  context_module: string;
  context_slug: string | null;
  created_at: string;
  updated_at: string;
}

interface AbyssContextValue {
  progress: LearningProgress;
  settings: AbyssSettings;
  hydrated: boolean;
  persistenceProvider: 'local-storage' | 'supabase';
  // Guest-to-account migration
  pendingGuestMigration: GuestMigrationSummary | null;
  guestMigrationLoading: boolean;
  migrateGuestProgress: () => Promise<{ ok: boolean; error?: string }>;
  dismissGuestMigration: () => void;
  // Progress actions
  markObjectExplored: (objectId: string) => void;
  toggleBookmark: (objectId: string) => void;
  completeChapter: (chapterId: string) => void;
  saveJourneyStage: (journeyId: string, stageIndex: number, paused?: boolean) => void;
  completeJourney: (journeyId: string) => void;
  markLessonViewed: (lessonId: string) => void;
  completeLesson: (lessonId: string) => void;
  recordQuiz: (
    targetId: string,
    score: number,
    total: number,
    options?: { kind?: 'lesson' | 'journey'; title?: string }
  ) => void;
  incrementSimulations: () => void;
  resetProgress: () => Promise<boolean>;
  // Settings actions
  updateSettings: (patch: Partial<AbyssSettings>) => void;
  setLearningDifficulty: (difficulty: LearningDifficulty) => void;
  resetSettings: () => void;
  // Active page context registration for context-aware Abyss AI
  setPageContext: (context: CompanionContextPayload | null) => void;
  setRouteFallbackContext: (context: CompanionContextPayload) => void;
  // AI Learning Companion drawer state & cloud chat sessions
  companionOpen: boolean;
  companionContext: CompanionContextPayload | null;
  companionMessages: CompanionMessage[];
  companionLoading: boolean;
  companionError: CompanionErrorState | null;
  companionStatus: CompanionServiceStatus;
  companionDemoMode: boolean;
  canRetryLastMessage: boolean;
  chatSessions: SavedChatSessionSummary[];
  activeChatSessionId: string | null;
  chatSessionsLoading: boolean;
  selectChatSession: (sessionId: string) => Promise<void>;
  startNewChatSession: () => void;
  deleteChatSession: (sessionId: string) => Promise<void>;
  setCompanionDemoMode: (enabled: boolean) => void;
  enableDemoAndRetry: () => Promise<void>;
  openCompanion: (context?: CompanionContextPayload, initialPrompt?: string) => void;
  closeCompanion: () => void;
  sendCompanionMessage: (
    text: string,
    overrideContext?: CompanionContextPayload
  ) => Promise<void>;
  retryLastCompanionMessage: () => Promise<void>;
  clearCompanionMessages: () => void;
}

const DEFAULT_COMPANION_CONTEXT: CompanionContextPayload = {
  sourceModule: 'explorer',
  currentPage: '/',
  title: 'ABYSS Observatory Overview',
  summary:
    'Ask astronomy and astrophysics questions grounded in observation, orbital mechanics, gravitational lensing, stellar evolution, and relativity.',
  scientificFacts: [
    'All ABYSS Physics Lab simulations compute numerical values deterministically in code.',
    'Celestial dossiers cite NASA JPL, ESA, NASA Exoplanet Archive, and Event Horizon Telescope data.',
  ],
  suggestedPrompts: [...DEFAULT_ABYSS_SUGGESTED_PROMPTS],
};

const AbyssContext = React.createContext<AbyssContextValue | null>(null);

export function AbyssProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, authLoading } = useAuth();
  const activeUserId = user?.id ?? null;

  const repository = React.useMemo<ProgressRepository>(
    () => createProgressRepository(activeUserId ? 'supabase' : 'local-storage'),
    [activeUserId]
  );

  const [progress, setProgress] = React.useState<LearningProgress>(DEFAULT_PROGRESS);
  const [settings, setSettings] = React.useState<AbyssSettings>(DEFAULT_SETTINGS);
  const [hydratedOwnerKey, setHydratedOwnerKey] = React.useState<string | null>(null);
  const [progressSyncOwnerKey, setProgressSyncOwnerKey] = React.useState<string | null>(null);
  const [prefsSyncOwnerKey, setPrefsSyncOwnerKey] = React.useState<string | null>(null);
  const currentOwnerKey = activeUserId ?? 'guest';
  const hydrated = hydratedOwnerKey === currentOwnerKey;

  const effectiveSettings = React.useMemo<AbyssSettings>(() => {
    if (activeUserId && profile?.id === activeUserId) {
      const displayName = profile.display_name.trim();
      if (displayName && displayName !== settings.observerName) {
        return { ...settings, observerName: displayName };
      }
    }
    return settings;
  }, [activeUserId, profile, settings]);

  const [pendingGuestMigration, setPendingGuestMigration] =
    React.useState<GuestMigrationSummary | null>(null);
  const [guestMigrationLoading, setGuestMigrationLoading] = React.useState(false);

  const [companionOpen, setCompanionOpen] = React.useState(false);
  const [explicitContext, setExplicitContext] =
    React.useState<CompanionContextPayload | null>(null);
  const [pageContext, setPageContextState] =
    React.useState<CompanionContextPayload | null>(null);
  const [routeFallbackContext, setRouteFallbackContextState] =
    React.useState<CompanionContextPayload>(DEFAULT_COMPANION_CONTEXT);

  const [companionMessages, setCompanionMessages] = React.useState<CompanionMessage[]>([]);
  const [companionLoading, setCompanionLoading] = React.useState(false);
  const [companionError, setCompanionError] = React.useState<CompanionErrorState | null>(null);
  const [companionStatus, setCompanionStatus] = React.useState<CompanionServiceStatus>({
    configured: null,
    model: OPENROUTER_PRIMARY_MODEL,
    demoAvailable: false,
  });
  const [companionDemoMode, setCompanionDemoModeState] = React.useState(false);
  const [lastAttempt, setLastAttempt] = React.useState<{
    text: string;
    context: CompanionContextPayload;
  } | null>(null);

  const [chatSessions, setChatSessions] = React.useState<SavedChatSessionSummary[]>([]);
  const [activeChatSessionId, setActiveChatSessionId] = React.useState<string | null>(null);
  const [chatSessionsLoading, setChatSessionsLoading] = React.useState(false);

  const activeChatSessionRef = React.useRef<string | null>(activeChatSessionId);
  React.useEffect(() => {
    activeChatSessionRef.current = activeChatSessionId;
  }, [activeChatSessionId]);

  // Per-conversation token keeps queued persistence writes attached to the
  // conversation they came from, even if the user starts/switches chats.
  const conversationTokenRef = React.useRef<{ sessionId: string | null }>({
    sessionId: null,
  });
  const requestGateRef = React.useRef(createChatRequestGate());
  const persistQueueRef = React.useRef<Promise<void>>(Promise.resolve());
  const chatSessionsRequestSeqRef = React.useRef(0);
  const guestMigrationSeqRef = React.useRef(0);
  const previousOwnerRef = React.useRef<string | null>(activeUserId);

  // Keep the ref synchronized with the committed auth identity before async
  // persistence tasks can run for the new render.
  const activeUserIdRef = React.useRef<string | null>(activeUserId);
  React.useEffect(() => {
    activeUserIdRef.current = activeUserId;
  }, [activeUserId]);

  const messagesRef = React.useRef<CompanionMessage[]>(companionMessages);
  React.useEffect(() => {
    messagesRef.current = companionMessages;
  }, [companionMessages]);

  React.useEffect(() => {
    const gate = requestGateRef.current;
    return () => {
      gate.cancel();
    };
  }, []);

  // Account transitions must not leak chat state, progress, queued writes, or
  // preferences across users while the new owner hydrates.
  React.useEffect(() => {
    if (previousOwnerRef.current === activeUserId) return;
    previousOwnerRef.current = activeUserId;

    requestGateRef.current.cancel();
    setCompanionLoading(false);
    conversationTokenRef.current = { sessionId: null };
    activeChatSessionRef.current = null;
    messagesRef.current = [];
    setCompanionMessages([]);
    setActiveChatSessionId(null);
    setCompanionError(null);
    setLastAttempt(null);
    setChatSessions([]);
    setChatSessionsLoading(false);
    chatSessionsRequestSeqRef.current += 1;
    guestMigrationSeqRef.current += 1;
    setPendingGuestMigration(null);
    setGuestMigrationLoading(false);
    setHydratedOwnerKey(null);
    setProgressSyncOwnerKey(null);
    setPrefsSyncOwnerKey(null);
    setProgress(DEFAULT_PROGRESS);
    setSettings(DEFAULT_SETTINGS);
  }, [activeUserId]);

  const demoModeRef = React.useRef<boolean>(companionDemoMode);
  React.useEffect(() => {
    demoModeRef.current = companionDemoMode;
  }, [companionDemoMode]);

  const difficultyRef = React.useRef<LearningDifficulty>(settings.learningDifficulty);
  React.useEffect(() => {
    difficultyRef.current = settings.learningDifficulty;
  }, [settings.learningDifficulty]);

  const companionContext = React.useMemo<CompanionContextPayload>(() => {
    const base = explicitContext ?? pageContext ?? routeFallbackContext ?? DEFAULT_COMPANION_CONTEXT;
    return {
      ...base,
      difficultyLevel: settings.learningDifficulty,
    };
  }, [explicitContext, pageContext, routeFallbackContext, settings.learningDifficulty]);

  // Probe server-side OpenRouter configuration status
  React.useEffect(() => {
    let active = true;
    void fetch('/api/ai/chat', { method: 'GET' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            configured?: boolean;
            model?: string;
            demoAvailable?: boolean;
          } | null
        ) => {
          if (!active || !data) return;
          setCompanionStatus({
            configured: Boolean(data.configured),
            model: data.model ?? OPENROUTER_PRIMARY_MODEL,
            demoAvailable: Boolean(data.demoAvailable),
          });
        }
      )
      .catch(() => {
        // Keep neutral status
      });
    return () => {
      active = false;
    };
  }, []);

  // Load saved chat sessions list for authenticated users. Responses are
  // sequence- and owner-guarded so an old account's request cannot populate
  // the new account's sidebar after a switch.
  const refreshChatSessions = React.useCallback(
    async (expectedUserId: string | null = activeUserIdRef.current) => {
      const requestSeq = ++chatSessionsRequestSeqRef.current;
      if (!expectedUserId) {
        setChatSessions([]);
        setActiveChatSessionId(null);
        setChatSessionsLoading(false);
        return;
      }
      if (activeUserIdRef.current !== expectedUserId) return;

      setChatSessionsLoading(true);
      try {
        const res = await fetch('/api/account/chat-sessions', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (
          requestSeq !== chatSessionsRequestSeqRef.current ||
          activeUserIdRef.current !== expectedUserId
        ) {
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { sessions?: unknown };
          if (
            requestSeq !== chatSessionsRequestSeqRef.current ||
            activeUserIdRef.current !== expectedUserId
          ) {
            return;
          }
          setChatSessions(
            Array.isArray(data.sessions)
              ? (data.sessions as SavedChatSessionSummary[])
              : []
          );
        }
      } catch {
        // Ignore transient network errors
      } finally {
        if (
          requestSeq === chatSessionsRequestSeqRef.current &&
          activeUserIdRef.current === expectedUserId
        ) {
          setChatSessionsLoading(false);
        }
      }
    },
    []
  );

  // Hydrate persisted progress & preferences cleanly for guest vs authenticated user
  React.useEffect(() => {
    if (authLoading) return;
    let active = true;
    const targetOwnerKey = activeUserId ?? 'guest';

    const hydrate = async () => {
      const localSettings = loadSettingsFromStorage();

      if (activeUserId) {
        const [cloudProgress, prefsResult] = await Promise.all([
          repository.load(),
          fetch('/api/account/preferences', {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store',
          })
            .then(async (r) => {
              if (!r.ok) return { ok: false as const, preferences: null };
              try {
                const data = (await r.json()) as { preferences?: unknown };
                if (
                  !data?.preferences ||
                  typeof data.preferences !== 'object' ||
                  Array.isArray(data.preferences)
                ) {
                  return { ok: false as const, preferences: null };
                }
                return {
                  ok: true as const,
                  preferences: data.preferences as Partial<AbyssSettings>,
                };
              } catch {
                return { ok: false as const, preferences: null };
              }
            })
            .catch(() => ({ ok: false as const, preferences: null })),
        ]);

        if (!active) return;

        setProgress(cloudProgress.progress);
        // Only allow writes back to the cloud after a successful load, so a
        // transient read failure cannot overwrite saved cloud progress or
        // preferences with defaults.
        setProgressSyncOwnerKey(cloudProgress.ok ? targetOwnerKey : null);

        const mergedSettings: AbyssSettings = sanitizeSettings({
          ...localSettings,
          ...(prefsResult.ok && prefsResult.preferences
            ? prefsResult.preferences
            : {}),
          observerName: localSettings.observerName,
        });
        setSettings(mergedSettings);
        setPrefsSyncOwnerKey(prefsResult.ok ? targetOwnerKey : null);

        const guestLocal = loadProgressFromStorage();
        if (hasMigratableGuestProgress(guestLocal)) {
          setPendingGuestMigration(summarizeGuestProgress(guestLocal));
        } else {
          setPendingGuestMigration(null);
        }

        void refreshChatSessions(activeUserId);
        setHydratedOwnerKey(targetOwnerKey);
        return;
      }

      const storedProgress = await repository.load();
      if (!active) return;

      setProgress(storedProgress.progress);
      // Local storage failures (corrupt JSON or blocked storage) should not
      // leave guest progress permanently unsavable; the next mutation repairs
      // or fails gracefully in save().
      setProgressSyncOwnerKey(targetOwnerKey);
      setPrefsSyncOwnerKey(null);
      setSettings(localSettings);
      setPendingGuestMigration(null);
      setChatSessions([]);
      setActiveChatSessionId(null);
      setHydratedOwnerKey(targetOwnerKey);
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, [activeUserId, authLoading, repository, refreshChatSessions]);

  // Persist progress changes (debounced slightly for Supabase to avoid redundant writes)
  React.useEffect(() => {
    if (!hydrated || progressSyncOwnerKey !== currentOwnerKey) return;
    if (repository.providerName === 'local-storage') {
      void repository.save(progress).catch(() => false);
      return;
    }
    const ownerAtSchedule = activeUserIdRef.current;
    const timer = window.setTimeout(() => {
      if (activeUserIdRef.current !== ownerAtSchedule) return;
      void repository.save(progress).catch(() => false);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    progress,
    hydrated,
    progressSyncOwnerKey,
    currentOwnerKey,
    repository,
  ]);

  // Persist guest settings locally and sync authenticated user_preferences.
  // Authenticated settings are not written into the shared local storage key,
  // so signing out restores the guest's own browser preferences.
  React.useEffect(() => {
    if (!hydrated) return;
    if (!activeUserId) {
      saveSettingsToStorage(settings);
    }
    document.documentElement.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false';
    document.documentElement.dataset.theme = settings.preferredTheme;

    if (!activeUserId || prefsSyncOwnerKey !== currentOwnerKey) return;
    const ownerAtSchedule = activeUserIdRef.current;
    const timer = window.setTimeout(() => {
      if (activeUserIdRef.current !== ownerAtSchedule) return;
      void fetch('/api/account/preferences', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      }).catch(() => {
        // Ignore transient sync error
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [
    settings,
    hydrated,
    activeUserId,
    prefsSyncOwnerKey,
    currentOwnerKey,
  ]);

  const migrateGuestProgress = React.useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    const expectedUserId = activeUserIdRef.current;
    if (!expectedUserId) {
      return { ok: false, error: 'Sign in first to migrate local guest progress.' };
    }
    const requestSeq = ++guestMigrationSeqRef.current;
    setGuestMigrationLoading(true);
    try {
      const guestProgress = loadProgressFromStorage();
      const res = await fetch('/api/account/progress/migrate', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestProgress }),
      });
      const data = (await res.json()) as {
        progress?: LearningProgress;
        error?: string;
      };
      if (
        requestSeq !== guestMigrationSeqRef.current ||
        activeUserIdRef.current !== expectedUserId
      ) {
        return { ok: false, error: 'Your account changed while migrating progress.' };
      }
      if (!res.ok || !data.progress) {
        return { ok: false, error: data.error ?? 'Unable to migrate local progress.' };
      }
      setProgress(data.progress);
      setProgressSyncOwnerKey(expectedUserId);
      saveProgressToStorage(DEFAULT_PROGRESS);
      setPendingGuestMigration(null);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while migrating guest progress.' };
    } finally {
      if (
        requestSeq === guestMigrationSeqRef.current &&
        activeUserIdRef.current === expectedUserId
      ) {
        setGuestMigrationLoading(false);
      }
    }
  }, []);

  const dismissGuestMigration = React.useCallback(() => {
    setPendingGuestMigration(null);
  }, []);

  const markObjectExplored = React.useCallback((objectId: string) => {
    setProgress((prev) => recordObjectExplored(prev, objectId));
  }, []);

  const toggleBookmark = React.useCallback((objectId: string) => {
    setProgress((prev) => toggleBookmarkObject(prev, objectId));
  }, []);

  const completeChapter = React.useCallback((chapterId: string) => {
    setProgress((prev) => recordChapterCompleted(prev, chapterId));
  }, []);

  const saveJourneyStage = React.useCallback(
    (journeyId: string, stageIndex: number, paused: boolean = false) => {
      setProgress((prev) => recordJourneyStageState(prev, journeyId, stageIndex, paused));
    },
    []
  );

  const completeJourney = React.useCallback((journeyId: string) => {
    setProgress((prev) => recordJourneyCompleted(prev, journeyId));
  }, []);

  const markLessonViewed = React.useCallback((lessonId: string) => {
    setProgress((prev) => recordLessonViewed(prev, lessonId));
  }, []);

  const completeLesson = React.useCallback((lessonId: string) => {
    setProgress((prev) => recordLessonCompleted(prev, lessonId));
  }, []);

  const recordQuiz = React.useCallback(
    (
      targetId: string,
      score: number,
      total: number,
      options?: { kind?: 'lesson' | 'journey'; title?: string }
    ) => {
      setProgress((prev) => recordQuizResult(prev, targetId, score, total, options));
    },
    []
  );

  const incrementSimulations = React.useCallback(() => {
    setProgress((prev) => incrementSimulationsRun(prev));
  }, []);

  const resetProgress = React.useCallback(async (): Promise<boolean> => {
    const ownerAtStart = activeUserIdRef.current;
    const ok = await repository.reset();
    if (!ok) return false;
    if (activeUserIdRef.current !== ownerAtStart) return false;
    setProgress(ownerAtStart ? createEmptyCloudProgress() : DEFAULT_PROGRESS);
    // A successful server/local reset is a known baseline, so subsequent
    // updates can sync even if the initial hydration read had failed.
    setProgressSyncOwnerKey(ownerAtStart ?? 'guest');
    return true;
  }, [repository]);

  const updateSettings = React.useCallback((patch: Partial<AbyssSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const setLearningDifficulty = React.useCallback((difficulty: LearningDifficulty) => {
    setSettings((prev) => ({ ...prev, learningDifficulty: difficulty }));
  }, []);

  const resetSettings = React.useCallback(() => {
    // Persistence happens in the settings effect: guest storage for guests,
    // cloud preferences for authenticated accounts.
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const setPageContext = React.useCallback((context: CompanionContextPayload | null) => {
    setPageContextState(context);
    if (context) {
      setExplicitContext(null);
    }
  }, []);

  const setRouteFallbackContext = React.useCallback((context: CompanionContextPayload) => {
    setRouteFallbackContextState(context);
    setExplicitContext(null);
  }, []);

  const setCompanionDemoMode = React.useCallback((enabled: boolean) => {
    setCompanionDemoModeState(enabled);
    demoModeRef.current = enabled;
    if (enabled) {
      setCompanionError((prev) => (prev?.code === 'MISSING_API_KEY' ? null : prev));
    }
  }, []);

  const cancelActiveRequest = React.useCallback(() => {
    requestGateRef.current?.cancel();
    setCompanionLoading(false);
  }, []);

  const persistChatTurnToSupabase = React.useCallback(
    (
      userMsg: CompanionMessage,
      assistantMsg: CompanionMessage,
      ctx: CompanionContextPayload
    ): Promise<void> => {
      const enqueuedUserId = activeUserIdRef.current;
      if (!enqueuedUserId) return Promise.resolve();

      const conversationToken = conversationTokenRef.current;
      const task = persistQueueRef.current
        .then(async () => {
          // Never write a queued conversation into a different account if the
          // user signed out or switched while the request was waiting.
          if (activeUserIdRef.current !== enqueuedUserId) return;
          const result = await persistChatTurn({
            existingSessionId: conversationToken.sessionId,
            title: ctx.title || userMsg.content.slice(0, 64),
            contextModule: ctx.sourceModule,
            contextSlug:
              ctx.selectedObject?.id ??
              ctx.currentJourney?.id ??
              ctx.currentLesson?.id ??
              null,
            user: {
              content: userMsg.content,
              contextTitle: userMsg.contextTitle,
            },
            assistant: {
              content: assistantMsg.content,
              contextTitle: assistantMsg.contextTitle,
              model: assistantMsg.model,
              isDemo: assistantMsg.isDemo,
            },
          });

          if (activeUserIdRef.current !== enqueuedUserId) return;

          if (result.sessionId) {
            conversationToken.sessionId = result.sessionId;
            if (conversationTokenRef.current === conversationToken) {
              activeChatSessionRef.current = result.sessionId;
              setActiveChatSessionId(result.sessionId);
            }
          }
          if (result.ok || result.createdSession) {
            void refreshChatSessions(enqueuedUserId);
          }
        })
        .catch(() => {
          // Non-blocking: chat stays in local UI state even if persistence fails.
        });

      persistQueueRef.current = task;
      return task;
    },
    [refreshChatSessions]
  );

  const selectChatSession = React.useCallback(
    async (sessionId: string) => {
      const expectedUserId = activeUserIdRef.current;
      if (!expectedUserId) return;
      const gate = requestGateRef.current;
      if (!gate) return;
      gate.cancel();
      const handle = gate.begin();
      if (!handle) return;

      setCompanionLoading(true);
      setCompanionError(null);
      setLastAttempt(null);

      try {
        const res = await fetch(`/api/account/chat-sessions/${sessionId}`, {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
          signal: handle.signal,
        });
        if (!handle.isCurrent() || activeUserIdRef.current !== expectedUserId) return;
        if (!res.ok) {
          setCompanionError({
            message: 'Unable to load that saved conversation. Please try again.',
            retryable: true,
          });
          return;
        }

        const data = (await res.json()) as { messages?: unknown };
        if (!handle.isCurrent() || activeUserIdRef.current !== expectedUserId) return;

        const rawMessages = Array.isArray(data.messages) ? data.messages : [];
        const loadedMessages: CompanionMessage[] = [];
        for (const item of rawMessages) {
          if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
          const record = item as Record<string, unknown>;
          if (
            typeof record.id !== 'string' ||
            (record.role !== 'user' && record.role !== 'assistant') ||
            typeof record.content !== 'string'
          ) {
            continue;
          }
          loadedMessages.push({
            id: record.id,
            role: record.role,
            content: record.content,
            contextTitle:
              typeof record.context_title === 'string'
                ? record.context_title
                : undefined,
            model: typeof record.model === 'string' ? record.model : undefined,
            isDemo: record.is_demo === true,
            timestamp:
              typeof record.created_at === 'string'
                ? record.created_at
                : new Date().toISOString(),
          });
        }

        conversationTokenRef.current = { sessionId };
        activeChatSessionRef.current = sessionId;
        messagesRef.current = loadedMessages;
        setActiveChatSessionId(sessionId);
        setCompanionMessages(loadedMessages);
        setCompanionError(null);
      } catch {
        if (!handle.isCurrent() || activeUserIdRef.current !== expectedUserId) return;
        setCompanionError({
          message:
            'Network error while loading that saved conversation. Please try again.',
          code: 'NETWORK_ERROR',
          retryable: true,
        });
      } finally {
        if (handle.isCurrent() && activeUserIdRef.current === expectedUserId) {
          handle.finish();
          setCompanionLoading(false);
        }
      }
    },
    []
  );

  const startNewChatSession = React.useCallback(() => {
    cancelActiveRequest();
    setActiveChatSessionId(null);
    activeChatSessionRef.current = null;
    conversationTokenRef.current = { sessionId: null };
    messagesRef.current = [];
    setCompanionMessages([]);
    setCompanionError(null);
    setLastAttempt(null);
  }, [cancelActiveRequest]);

  const deleteChatSession = React.useCallback(
    async (sessionId: string) => {
      const expectedUserId = activeUserIdRef.current;
      if (!expectedUserId) return;
      try {
        const res = await fetch(`/api/account/chat-sessions/${sessionId}`, {
          method: 'DELETE',
          credentials: 'same-origin',
        });
        if (activeUserIdRef.current !== expectedUserId) return;
        if (res.ok) {
          setChatSessions((prev) => prev.filter((s) => s.id !== sessionId));
          if (activeChatSessionRef.current === sessionId) {
            cancelActiveRequest();
            activeChatSessionRef.current = null;
            conversationTokenRef.current = { sessionId: null };
            messagesRef.current = [];
            setActiveChatSessionId(null);
            setCompanionMessages([]);
            setCompanionError(null);
            setLastAttempt(null);
          }
          return;
        }
        setCompanionError({
          message: 'Unable to delete that saved conversation. Please try again.',
          retryable: true,
        });
      } catch {
        if (activeUserIdRef.current !== expectedUserId) return;
        setCompanionError({
          message:
            'Network error while deleting that saved conversation. Please try again.',
          code: 'NETWORK_ERROR',
          retryable: true,
        });
      }
    },
    [cancelActiveRequest]
  );

  const dispatchChatRequest = React.useCallback(
    async (
      text: string,
      activeCtx: CompanionContextPayload,
      options?: { isRetry?: boolean; forceDemo?: boolean }
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const gate = requestGateRef.current;
      if (!gate) return;
      const handle = gate.begin();
      if (!handle) return;

      setCompanionLoading(true);
      setCompanionError(null);

      const currentPath =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : activeCtx.currentPage ?? '/';

      const enrichedContext: CompanionContextPayload = {
        ...activeCtx,
        currentPage: activeCtx.currentPage ?? currentPath,
        difficultyLevel: difficultyRef.current,
      };

      const isRetry = Boolean(options?.isRetry);
      const priorHistory = buildChatHistory(messagesRef.current, {
        retryMessage: isRetry ? trimmed : undefined,
      });

      const userMsg: CompanionMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        contextTitle: enrichedContext.title,
        timestamp: new Date().toISOString(),
      };

      if (!isRetry) {
        const nextMessages = [...messagesRef.current, userMsg];
        messagesRef.current = nextMessages;
        setCompanionMessages(nextMessages);
      }

      setLastAttempt({ text: trimmed, context: enrichedContext });

      try {
        const result = await requestChatCompletion(
          {
            message: trimmed,
            history: priorHistory,
            context: enrichedContext,
            difficulty: difficultyRef.current,
            demoMode: options?.forceDemo ?? demoModeRef.current,
          },
          { signal: handle.signal }
        );

        if (!handle.isCurrent()) return;

        if (!result.ok) {
          if (result.error.code === 'MISSING_API_KEY') {
            setCompanionStatus((prev) => ({
              ...prev,
              configured: false,
              demoAvailable: true,
            }));
          }
          setCompanionError({
            message: result.error.message,
            code: result.error.code,
            retryable: result.error.retryable,
            setupHint: result.error.setupHint,
            demoAvailable: result.error.demoAvailable,
          });
          return;
        }

        const assistantMsg: CompanionMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: result.reply,
          contextTitle: enrichedContext.title,
          timestamp: new Date().toISOString(),
          isDemo: result.isDemo,
          model: result.model,
        };
        const nextMessages = [...messagesRef.current, assistantMsg];
        messagesRef.current = nextMessages;
        setCompanionMessages(nextMessages);
        setLastAttempt(null);

        void persistChatTurnToSupabase(userMsg, assistantMsg, enrichedContext);
      } catch {
        if (!handle.isCurrent() || handle.signal.aborted) return;
        setCompanionError({
          message:
            'Network error while contacting Abyss AI. Check your connection and click Retry.',
          code: 'NETWORK_ERROR',
          retryable: true,
        });
      } finally {
        if (handle.isCurrent()) {
          handle.finish();
          setCompanionLoading(false);
        }
      }
    },
    [persistChatTurnToSupabase]
  );

  const sendCompanionMessage = React.useCallback(
    async (text: string, overrideContext?: CompanionContextPayload) => {
      const activeCtx = overrideContext ?? companionContext;
      await dispatchChatRequest(text, activeCtx, { isRetry: false });
    },
    [companionContext, dispatchChatRequest]
  );

  const retryLastCompanionMessage = React.useCallback(async () => {
    if (
      !lastAttempt ||
      companionLoading ||
      companionError?.retryable === false
    ) {
      return;
    }
    await dispatchChatRequest(lastAttempt.text, lastAttempt.context, {
      isRetry: true,
    });
  }, [lastAttempt, companionLoading, companionError, dispatchChatRequest]);

  const enableDemoAndRetry = React.useCallback(async () => {
    setCompanionDemoMode(true);
    if (lastAttempt && !companionLoading) {
      await dispatchChatRequest(lastAttempt.text, lastAttempt.context, {
        isRetry: true,
        forceDemo: true,
      });
    }
  }, [setCompanionDemoMode, lastAttempt, companionLoading, dispatchChatRequest]);

  const openCompanion = React.useCallback(
    (context?: CompanionContextPayload, initialPrompt?: string) => {
      const nextCtx = context ?? pageContext ?? routeFallbackContext ?? DEFAULT_COMPANION_CONTEXT;
      if (context) {
        setExplicitContext(context);
      }
      setCompanionError(null);
      setCompanionOpen(true);
      if (initialPrompt && initialPrompt.trim()) {
        void dispatchChatRequest(initialPrompt.trim(), nextCtx, { isRetry: false });
      }
    },
    [pageContext, routeFallbackContext, dispatchChatRequest]
  );

  const closeCompanion = React.useCallback(() => {
    setCompanionOpen(false);
  }, []);

  const clearCompanionMessages = React.useCallback(() => {
    cancelActiveRequest();
    setCompanionMessages([]);
    messagesRef.current = [];
    setCompanionError(null);
    setLastAttempt(null);
    setActiveChatSessionId(null);
    activeChatSessionRef.current = null;
    conversationTokenRef.current = { sessionId: null };
  }, [cancelActiveRequest]);

  const persistenceProvider = repository.providerName;
  const canRetryLastMessage =
    Boolean(lastAttempt) &&
    !companionLoading &&
    companionError?.retryable !== false;

  const value = React.useMemo<AbyssContextValue>(
    () => ({
      progress,
      settings: effectiveSettings,
      hydrated,
      persistenceProvider,
      pendingGuestMigration,
      guestMigrationLoading,
      migrateGuestProgress,
      dismissGuestMigration,
      markObjectExplored,
      toggleBookmark,
      completeChapter,
      saveJourneyStage,
      completeJourney,
      markLessonViewed,
      completeLesson,
      recordQuiz,
      incrementSimulations,
      resetProgress,
      updateSettings,
      setLearningDifficulty,
      resetSettings,
      setPageContext,
      setRouteFallbackContext,
      companionOpen,
      companionContext,
      companionMessages,
      companionLoading,
      companionError,
      companionStatus,
      companionDemoMode,
      canRetryLastMessage,
      chatSessions,
      activeChatSessionId,
      chatSessionsLoading,
      selectChatSession,
      startNewChatSession,
      deleteChatSession,
      setCompanionDemoMode,
      enableDemoAndRetry,
      openCompanion,
      closeCompanion,
      sendCompanionMessage,
      retryLastCompanionMessage,
      clearCompanionMessages,
    }),
    [
      progress,
      effectiveSettings,
      hydrated,
      persistenceProvider,
      pendingGuestMigration,
      guestMigrationLoading,
      migrateGuestProgress,
      dismissGuestMigration,
      markObjectExplored,
      toggleBookmark,
      completeChapter,
      saveJourneyStage,
      completeJourney,
      markLessonViewed,
      completeLesson,
      recordQuiz,
      incrementSimulations,
      resetProgress,
      updateSettings,
      setLearningDifficulty,
      resetSettings,
      setPageContext,
      setRouteFallbackContext,
      companionOpen,
      companionContext,
      companionMessages,
      companionLoading,
      companionError,
      companionStatus,
      companionDemoMode,
      canRetryLastMessage,
      chatSessions,
      activeChatSessionId,
      chatSessionsLoading,
      selectChatSession,
      startNewChatSession,
      deleteChatSession,
      setCompanionDemoMode,
      enableDemoAndRetry,
      openCompanion,
      closeCompanion,
      sendCompanionMessage,
      retryLastCompanionMessage,
      clearCompanionMessages,
    ]
  );

  return <AbyssContext.Provider value={value}>{children}</AbyssContext.Provider>;
}

export function useAbyss(): AbyssContextValue {
  const ctx = React.useContext(AbyssContext);
  if (!ctx) {
    throw new Error('useAbyss must be used within an AbyssProvider');
  }
  return ctx;
}
