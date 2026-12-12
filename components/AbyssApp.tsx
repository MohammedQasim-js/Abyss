'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AbyssHeader from './AbyssHeader';
import CosmicExplorerView from './explorer/CosmicExplorerView';
import PhysicsLabView from './physics/PhysicsLabView';
import JourneyModeView from './journeys/JourneyModeView';
import LearningHubView from './hub/LearningHubView';
import CompanionPanel from './companion/CompanionPanel';
import { getObjectById, getSceneById } from '@/lib/data/celestial-catalog';
import {
  DEFAULT_PROGRESS,
  incrementSimulationsRun,
  loadProgressFromStorage,
  recordChapterCompleted,
  recordLessonCompleted,
  recordObjectExplored,
  recordQuizResult,
  saveProgressToStorage,
  setLastActiveModule,
  toggleBookmarkObject,
} from '@/lib/storage';
import type {
  CompanionContextPayload,
  CompanionMessage,
  LearningProgress,
  ModuleId,
  PhysicsLabId,
  SceneId,
} from '@/lib/types';

export default function AbyssApp() {
  const [activeModule, setActiveModule] = useState<ModuleId>('explorer');
  const [activeSceneId, setActiveSceneId] = useState<SceneId>('solar-system');
  const [selectedObjectId, setSelectedObjectId] = useState<string>('earth');
  const [activeLabId, setActiveLabId] = useState<PhysicsLabId>('orbital');
  const [activeLabPresetId, setActiveLabPresetId] = useState<string | null>(null);

  const [progress, setProgress] = useState<LearningProgress>(DEFAULT_PROGRESS);
  const [hydrated, setHydrated] = useState(false);

  // Contextual AI Learning Companion State
  const [companionDrawerOpen, setCompanionDrawerOpen] = useState(false);
  const [companionContext, setCompanionContext] =
    useState<CompanionContextPayload | null>(null);
  const [messages, setMessages] = useState<CompanionMessage[]>([]);
  const [companionLoading, setCompanionLoading] = useState(false);
  const [companionError, setCompanionError] = useState<string | null>(null);

  // Load persisted progress on mount after hydration
  useEffect(() => {
    queueMicrotask(() => {
      const loaded = loadProgressFromStorage();
      setProgress(loaded);
      setHydrated(true);
    });
  }, []);

  // Persist progress changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    saveProgressToStorage(progress);
  }, [progress, hydrated]);

  const handleNavigate = useCallback((moduleId: ModuleId) => {
    setActiveModule(moduleId);
    if (moduleId === 'companion') {
      setCompanionDrawerOpen(false);
    }
    setProgress((prev) => setLastActiveModule(prev, moduleId));
  }, []);

  const handleChangeScene = useCallback(
    (sceneId: SceneId, focusObjectId?: string) => {
      const targetScene = getSceneById(sceneId);
      const nextObjId = focusObjectId ?? targetScene.defaultFocusId;
      setActiveSceneId(sceneId);
      setSelectedObjectId(nextObjId);
      setProgress((prev) => recordObjectExplored(prev, nextObjId));
    },
    []
  );

  const handleSelectObject = useCallback((objectId: string) => {
    setSelectedObjectId(objectId);
    setProgress((prev) => recordObjectExplored(prev, objectId));
  }, []);

  const handleToggleBookmark = useCallback((objectId: string) => {
    setProgress((prev) => toggleBookmarkObject(prev, objectId));
  }, []);

  const handleOpenSceneFromModule = useCallback(
    (sceneId: SceneId, objectId?: string) => {
      handleChangeScene(sceneId, objectId);
      handleNavigate('explorer');
    },
    [handleChangeScene, handleNavigate]
  );

  const handleOpenLabFromModule = useCallback(
    (labId: PhysicsLabId, presetId?: string) => {
      setActiveLabId(labId);
      setActiveLabPresetId(presetId ?? null);
      handleNavigate('physics');
    },
    [handleNavigate]
  );

  const handleSimulationInteract = useCallback(() => {
    setProgress((prev) => incrementSimulationsRun(prev));
  }, []);

  const handleCompleteChapter = useCallback((chapterId: string) => {
    setProgress((prev) => recordChapterCompleted(prev, chapterId));
  }, []);

  const handleCompleteLesson = useCallback((lessonId: string) => {
    setProgress((prev) => recordLessonCompleted(prev, lessonId));
  }, []);

  const handleRecordQuiz = useCallback(
    (lessonId: string, score: number, total: number) => {
      setProgress((prev) => recordQuizResult(prev, lessonId, score, total));
    },
    []
  );

  const handleResetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
    saveProgressToStorage(DEFAULT_PROGRESS);
  }, []);

  const openCompanionWithContext = useCallback((ctx: CompanionContextPayload) => {
    setCompanionContext(ctx);
    setCompanionError(null);
    setCompanionDrawerOpen(true);
  }, []);

  const handleHeaderAskCompanion = useCallback(() => {
    if (activeModule === 'companion') return;
    if (!companionContext) {
      const currentObj = getObjectById(selectedObjectId);
      if (currentObj) {
        setCompanionContext({
          sourceModule: activeModule,
          title: currentObj.name,
          summary: currentObj.summary,
          scientificFacts: currentObj.metrics.map(
            (m) => `${m.label}: ${m.value} ${m.unit ?? ''}`
          ),
          suggestedPrompts: currentObj.suggestedQuestions,
        });
      }
    }
    setCompanionDrawerOpen(true);
  }, [activeModule, companionContext, selectedObjectId]);

  const handleSendCompanionMessage = useCallback(
    async (text: string) => {
      const userMsg: CompanionMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: text,
        contextTitle: companionContext?.title,
        timestamp: new Date().toISOString(),
      };
      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setCompanionLoading(true);
      setCompanionError(null);

      try {
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: messages.slice(-6).map((m) => ({
              role: m.role,
              content: m.content,
            })),
            context: companionContext,
          }),
        });

        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          throw new Error(
            data.error ?? 'Unable to get a response from the AI Learning Companion.'
          );
        }

        const assistantMsg: CompanionMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          contextTitle: companionContext?.title,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err: unknown) {
        setCompanionError(
          err instanceof Error
            ? err.message
            : 'Unable to reach the AI Learning Companion.'
        );
      } finally {
        setCompanionLoading(false);
      }
    },
    [companionContext, messages]
  );

  return (
    <div
      data-active-module={activeModule}
      className="flex min-h-screen flex-col bg-[#090B1B] text-[#F5F4FF]"
    >
      <AbyssHeader
        activeModule={activeModule}
        onNavigate={handleNavigate}
        onOpenCompanionDrawer={handleHeaderAskCompanion}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeModule}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            {activeModule === 'explorer' && (
              <CosmicExplorerView
                activeSceneId={activeSceneId}
                selectedObjectId={selectedObjectId}
                bookmarkedIds={progress.bookmarkedObjectIds}
                onChangeScene={handleChangeScene}
                onSelectObject={handleSelectObject}
                onToggleBookmark={handleToggleBookmark}
                onOpenLab={handleOpenLabFromModule}
                onAskCompanion={openCompanionWithContext}
              />
            )}

            {activeModule === 'physics' && (
              <PhysicsLabView
                key={`${activeLabId}-${activeLabPresetId ?? 'default'}`}
                activeLabId={activeLabId}
                initialPresetId={activeLabPresetId}
                onChangeLab={(labId) => {
                  setActiveLabId(labId);
                  setActiveLabPresetId(null);
                }}
                onSimulationInteract={handleSimulationInteract}
                onAskCompanion={openCompanionWithContext}
              />
            )}

            {activeModule === 'journeys' && (
              <JourneyModeView
                completedChapterIds={progress.completedChapterIds}
                onCompleteChapter={handleCompleteChapter}
                onOpenScene={handleOpenSceneFromModule}
                onOpenLab={handleOpenLabFromModule}
                onAskCompanion={openCompanionWithContext}
              />
            )}

            {activeModule === 'hub' && (
              <LearningHubView
                progress={progress}
                onCompleteLesson={handleCompleteLesson}
                onRecordQuiz={handleRecordQuiz}
                onResetProgress={handleResetProgress}
                onOpenScene={handleOpenSceneFromModule}
                onOpenLab={(labId) => handleOpenLabFromModule(labId)}
              />
            )}

            {activeModule === 'companion' && (
              <div className="px-4 py-8 sm:px-6 lg:px-8">
                <CompanionPanel
                  mode="full"
                  context={companionContext}
                  messages={messages}
                  onSendMessage={handleSendCompanionMessage}
                  onClearMessages={() => {
                    setMessages([]);
                    setCompanionError(null);
                  }}
                  isLoading={companionLoading}
                  error={companionError}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Quiet Editorial Observatory Footer (hidden on full-bleed Explorer viewport to preserve 100vh immersion) */}
      {activeModule !== 'explorer' && (
        <footer className="mt-12 border-t border-[#A5A7C4]/12 bg-[#090B1B] py-6">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-2 px-4 text-xs text-[#A5A7C4] sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <p className="font-display font-semibold tracking-[0.14em] text-[#F5F4FF]">
              ABYSS
              <span className="ml-3 font-sans font-normal tracking-normal text-[#A5A7C4]">
                Learn the depths of the Universe.
              </span>
            </p>
            <p>
              Scientific references: NASA JPL · NASA Exoplanet Archive · ESA · Event Horizon Telescope
            </p>
          </div>
        </footer>
      )}

      {/* Contextual Slide-Over AI Companion Drawer */}
      {companionDrawerOpen && activeModule !== 'companion' && (
        <div
          role="dialog"
          aria-label="ABYSS AI Learning Companion Drawer"
          className="fixed inset-0 z-50 flex justify-end bg-[#090B1B]/70"
        >
          <div className="h-full w-full max-w-md border-l border-[#A5A7C4]/20 shadow-2xl">
            <CompanionPanel
              mode="drawer"
              context={companionContext}
              messages={messages}
              onSendMessage={handleSendCompanionMessage}
              onClearMessages={() => {
                setMessages([]);
                setCompanionError(null);
              }}
              onCloseDrawer={() => setCompanionDrawerOpen(false)}
              isLoading={companionLoading}
              error={companionError}
            />
          </div>
        </div>
      )}
    </div>
  );
}
