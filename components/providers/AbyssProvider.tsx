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
  saveSettingsToStorage,
  type AbyssSettings,
} from '@/lib/settings';
import {
  DEFAULT_ABYSS_SUGGESTED_PROMPTS,
  MAX_HISTORY_MESSAGES,
  OPENROUTER_MODEL,
} from '@/lib/ai/abyss-ai';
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
  resetProgress: () => void;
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
  const currentOwnerKey = activeUserId ?? 'guest';
  const hydrated = hydratedOwnerKey === currentOwnerKey;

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
    model: OPENROUTER_MODEL,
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

  const activeUserIdRef = React.useRef<string | null>(activeUserId);
  React.useEffect(() => {
    activeUserIdRef.current = activeUserId;
  }, [activeUserId]);

  const messagesRef = React.useRef<CompanionMessage[]>(companionMessages);
  React.useEffect(() => {
    messagesRef.current = companionMessages;
  }, [companionMessages]);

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
            model: data.model ?? OPENROUTER_MODEL,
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

  // Load saved chat sessions list for authenticated users
  const refreshChatSessions = React.useCallback(async () => {
    if (!activeUserIdRef.current) {
      setChatSessions([]);
      setActiveChatSessionId(null);
      return;
    }
    setChatSessionsLoading(true);
    try {
      const res = await fetch('/api/account/chat-sessions', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as { sessions?: SavedChatSessionSummary[] };
        setChatSessions(data.sessions ?? []);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setChatSessionsLoading(false);
    }
  }, []);

  // Hydrate persisted progress & preferences cleanly for guest vs authenticated user
  React.useEffect(() => {
    if (authLoading) return;
    let active = true;
    const targetOwnerKey = activeUserId ?? 'guest';

    const hydrate = async () => {
      const localSettings = loadSettingsFromStorage();

      if (activeUserId) {
        const [cloudProgress, cloudPrefsRes] = await Promise.all([
          repository.load(),
          fetch('/api/account/preferences', {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store',
          })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null) as Promise<{ preferences?: AbyssSettings } | null>,
        ]);

        if (!active) return;

        setProgress(cloudProgress);
        const mergedSettings: AbyssSettings = {
          ...(cloudPrefsRes?.preferences ?? localSettings),
          observerName: profile?.display_name ?? localSettings.observerName,
        };
        setSettings(mergedSettings);

        const guestLocal = loadProgressFromStorage();
        if (hasMigratableGuestProgress(guestLocal)) {
          setPendingGuestMigration(summarizeGuestProgress(guestLocal));
        } else {
          setPendingGuestMigration(null);
        }

        void refreshChatSessions();
        setHydratedOwnerKey(targetOwnerKey);
        return;
      }

      const storedProgress = await repository.load();
      if (!active) return;

      setProgress(storedProgress);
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
  }, [activeUserId, authLoading, repository, profile?.display_name, refreshChatSessions]);

  // Persist progress changes (debounced slightly for Supabase to avoid redundant writes)
  React.useEffect(() => {
    if (!hydrated) return;
    if (repository.providerName === 'local-storage') {
      void repository.save(progress);
      return;
    }
    const timer = window.setTimeout(() => {
      void repository.save(progress);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [progress, hydrated, repository]);

  // Persist settings locally & sync user_preferences to Supabase when authenticated
  React.useEffect(() => {
    if (!hydrated) return;
    saveSettingsToStorage(settings);
    document.documentElement.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false';
    document.documentElement.dataset.theme = settings.preferredTheme;

    if (!activeUserId) return;
    const timer = window.setTimeout(() => {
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
  }, [settings, hydrated, activeUserId]);

  const migrateGuestProgress = React.useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    if (!activeUserId) {
      return { ok: false, error: 'Sign in first to migrate local guest progress.' };
    }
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
      if (!res.ok || !data.progress) {
        return { ok: false, error: data.error ?? 'Unable to migrate local progress.' };
      }
      setProgress(data.progress);
      saveProgressToStorage(DEFAULT_PROGRESS);
      setPendingGuestMigration(null);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while migrating guest progress.' };
    } finally {
      setGuestMigrationLoading(false);
    }
  }, [activeUserId]);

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

  const resetProgress = React.useCallback(() => {
    setProgress(activeUserId ? createEmptyCloudProgress() : DEFAULT_PROGRESS);
    void repository.reset();
  }, [repository, activeUserId]);

  const updateSettings = React.useCallback((patch: Partial<AbyssSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const setLearningDifficulty = React.useCallback((difficulty: LearningDifficulty) => {
    setSettings((prev) => ({ ...prev, learningDifficulty: difficulty }));
  }, []);

  const resetSettings = React.useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    saveSettingsToStorage(DEFAULT_SETTINGS);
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

  const persistChatTurnToSupabase = React.useCallback(
    async (
      userMsg: CompanionMessage,
      assistantMsg: CompanionMessage,
      ctx: CompanionContextPayload
    ) => {
      if (!activeUserIdRef.current) return;
      try {
        let sessionId = activeChatSessionRef.current;
        if (!sessionId) {
          const createRes = await fetch('/api/account/chat-sessions', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: ctx.title || userMsg.content.slice(0, 64),
              context_module: ctx.sourceModule,
              context_slug:
                ctx.selectedObject?.id ??
                ctx.currentJourney?.id ??
                ctx.currentLesson?.id ??
                null,
            }),
          });
          if (!createRes.ok) return;
          const created = (await createRes.json()) as {
            session?: SavedChatSessionSummary;
          };
          if (!created.session?.id) return;
          sessionId = created.session.id;
          activeChatSessionRef.current = sessionId;
          setActiveChatSessionId(sessionId);
        }

        await fetch(`/api/account/chat-sessions/${sessionId}`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [
              {
                role: 'user',
                content: userMsg.content,
                contextTitle: userMsg.contextTitle,
              },
              {
                role: 'assistant',
                content: assistantMsg.content,
                contextTitle: assistantMsg.contextTitle,
                model: assistantMsg.model,
                isDemo: assistantMsg.isDemo,
              },
            ],
          }),
        });

        void refreshChatSessions();
      } catch {
        // Non-blocking: chat still stays in UI state
      }
    },
    [refreshChatSessions]
  );

  const selectChatSession = React.useCallback(async (sessionId: string) => {
    if (!activeUserIdRef.current) return;
    setCompanionLoading(true);
    setCompanionError(null);
    try {
      const res = await fetch(`/api/account/chat-sessions/${sessionId}`, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as {
        messages?: Array<{
          id: string;
          role: 'user' | 'assistant';
          content: string;
          context_title?: string | null;
          model?: string | null;
          is_demo?: boolean;
          created_at: string;
        }>;
      };
      setActiveChatSessionId(sessionId);
      activeChatSessionRef.current = sessionId;
      setCompanionMessages(
        (data.messages ?? []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          contextTitle: m.context_title ?? undefined,
          model: m.model ?? undefined,
          isDemo: Boolean(m.is_demo),
          timestamp: m.created_at,
        }))
      );
    } finally {
      setCompanionLoading(false);
    }
  }, []);

  const startNewChatSession = React.useCallback(() => {
    setActiveChatSessionId(null);
    activeChatSessionRef.current = null;
    setCompanionMessages([]);
    setCompanionError(null);
    setLastAttempt(null);
  }, []);

  const deleteChatSession = React.useCallback(async (sessionId: string) => {
    if (!activeUserIdRef.current) return;
    try {
      const res = await fetch(`/api/account/chat-sessions/${sessionId}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (res.ok) {
        setChatSessions((prev) => prev.filter((s) => s.id !== sessionId));
        if (activeChatSessionRef.current === sessionId) {
          activeChatSessionRef.current = null;
          setActiveChatSessionId(null);
          setCompanionMessages([]);
        }
      }
    } catch {
      // Ignore transient errors
    }
  }, []);

  const dispatchChatRequest = React.useCallback(
    async (
      text: string,
      activeCtx: CompanionContextPayload,
      options?: { isRetry?: boolean; forceDemo?: boolean }
    ) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const currentPath =
        typeof window !== 'undefined'
          ? `${window.location.pathname}${window.location.search}`
          : activeCtx.currentPage ?? '/';

      const enrichedContext: CompanionContextPayload = {
        ...activeCtx,
        currentPage: activeCtx.currentPage ?? currentPath,
        difficultyLevel: difficultyRef.current,
      };

      const priorHistory = messagesRef.current.slice(-MAX_HISTORY_MESSAGES).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const userMsg: CompanionMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        contextTitle: enrichedContext.title,
        timestamp: new Date().toISOString(),
      };

      if (!options?.isRetry) {
        setCompanionMessages((prev) => [...prev, userMsg]);
      }

      setLastAttempt({ text: trimmed, context: enrichedContext });
      setCompanionLoading(true);
      setCompanionError(null);

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: trimmed,
            history: priorHistory,
            context: enrichedContext,
            difficulty: difficultyRef.current,
            demoMode: options?.forceDemo ?? demoModeRef.current,
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          isDemo?: boolean;
          model?: string;
          error?: string;
          code?: string;
          retryable?: boolean;
          setupHint?: string;
          demoAvailable?: boolean;
        };

        if (!res.ok || !data.reply) {
          if (data.code === 'MISSING_API_KEY') {
            setCompanionStatus((prev) => ({
              ...prev,
              configured: false,
              demoAvailable: true,
            }));
          }
          setCompanionError({
            message:
              data.error ??
              'Unable to reach Abyss AI right now. Please try again in a moment.',
            code: data.code,
            retryable: data.retryable ?? res.status >= 500,
            setupHint: data.setupHint,
            demoAvailable: data.demoAvailable,
          });
          return;
        }

        const assistantMsg: CompanionMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          contextTitle: enrichedContext.title,
          timestamp: new Date().toISOString(),
          isDemo: Boolean(data.isDemo),
          model: data.model,
        };
        setCompanionMessages((prev) => [...prev, assistantMsg]);
        setLastAttempt(null);

        void persistChatTurnToSupabase(userMsg, assistantMsg, enrichedContext);
      } catch {
        setCompanionError({
          message:
            'Network error while contacting Abyss AI. Check your connection and click Retry.',
          code: 'NETWORK_ERROR',
          retryable: true,
        });
      } finally {
        setCompanionLoading(false);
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
    if (!lastAttempt || companionLoading) return;
    await dispatchChatRequest(lastAttempt.text, lastAttempt.context, {
      isRetry: true,
    });
  }, [lastAttempt, companionLoading, dispatchChatRequest]);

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
    setCompanionMessages([]);
    setCompanionError(null);
    setLastAttempt(null);
    setActiveChatSessionId(null);
    activeChatSessionRef.current = null;
  }, []);

  const persistenceProvider = repository.providerName;
  const canRetryLastMessage = Boolean(lastAttempt) && !companionLoading;

  const value = React.useMemo<AbyssContextValue>(
    () => ({
      progress,
      settings,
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
      settings,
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
