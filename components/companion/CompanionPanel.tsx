'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Compass,
  FlaskConical,
  History,
  KeyRound,
  Loader2,
  MessageSquare,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CompanionErrorState,
  CompanionServiceStatus,
  SavedChatSessionSummary,
} from '@/components/providers/AbyssProvider';
import {
  DEFAULT_ABYSS_SUGGESTED_PROMPTS,
  OPENROUTER_PRIMARY_MODEL,
} from '@/lib/ai/abyss-ai';
import type {
  CompanionContextPayload,
  CompanionMessage,
  LearningDifficulty,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button, SegmentedControl } from '@/components/ui';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';
import AbyssMarkdown from '@/components/companion/AbyssMarkdown';
import {
  AssistantGlyph,
  CompanionLoadingIndicator,
} from '@/components/companion/CompanionLoadingIndicator';

interface CompanionPanelProps {
  mode: 'full' | 'drawer';
  context: CompanionContextPayload | null;
  messages: CompanionMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onRetryLastMessage?: () => Promise<void>;
  onClearMessages: () => void;
  onCloseDrawer?: () => void;
  isLoading: boolean;
  error: CompanionErrorState | string | null;
  canRetry?: boolean;
  difficulty?: LearningDifficulty;
  onChangeDifficulty?: (difficulty: LearningDifficulty) => void;
  serviceStatus?: CompanionServiceStatus;
  demoModeEnabled?: boolean;
  onToggleDemoMode?: (enabled: boolean) => void;
  onEnableDemoAndRetry?: () => Promise<void>;
  isAuthenticated?: boolean;
  chatSessions?: SavedChatSessionSummary[];
  activeChatSessionId?: string | null;
  chatSessionsLoading?: boolean;
  onSelectChatSession?: (sessionId: string) => Promise<void>;
  onStartNewChatSession?: () => void;
  onDeleteChatSession?: (sessionId: string) => Promise<void>;
}

const DIFFICULTY_LEVELS: readonly LearningDifficulty[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

function normalizeError(
  error: CompanionErrorState | string | null
): CompanionErrorState | null {
  if (!error) return null;
  if (typeof error === 'string') {
    return { message: error, retryable: true };
  }
  return error;
}

function formatMessageTime(timestamp?: string): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function CompanionPanel({
  mode,
  context,
  messages,
  onSendMessage,
  onRetryLastMessage,
  onClearMessages,
  onCloseDrawer,
  isLoading,
  error,
  canRetry = false,
  difficulty = 'Intermediate',
  onChangeDifficulty,
  serviceStatus,
  demoModeEnabled = false,
  onToggleDemoMode,
  onEnableDemoAndRetry,
  isAuthenticated = false,
  chatSessions = [],
  activeChatSessionId = null,
  chatSessionsLoading = false,
  onSelectChatSession,
  onStartNewChatSession,
  onDeleteChatSession,
}: CompanionPanelProps) {
  const [input, setInput] = React.useState('');
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const transcriptRef = React.useRef<HTMLDivElement | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const reducedMotion = useAbyssMotionPreference();

  const normalizedError = normalizeError(error);
  const isUnconfigured = serviceStatus?.configured === false;

  const prompts = React.useMemo(() => {
    const base = [...DEFAULT_ABYSS_SUGGESTED_PROMPTS];
    if (context?.suggestedPrompts?.length) {
      for (const p of context.suggestedPrompts) {
        if (!base.includes(p) && base.length < 7) {
          base.push(p);
        }
      }
    }
    return base;
  }, [context]);

  // Keep the transcript scrolled to the newest turn without touching page scroll.
  // When there is no conversation yet, start at the top so the intro and first
  // suggested questions are visible on small screens.
  React.useEffect(() => {
    const el = transcriptRef.current;
    if (!el) return;
    if (messages.length === 0 && !isLoading) {
      el.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [messages.length, isLoading, normalizedError?.message, reducedMotion]);

  // Grow the composer with multi-line input while keeping it capped.
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const submitMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setValidationError('Enter an astronomy question to ask Abyss AI.');
      return;
    }
    if (isLoading) return;
    setValidationError(null);
    setInput('');
    await onSendMessage(trimmed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitMessage(input);
    }
  };

  const contextTag = React.useMemo(() => {
    if (!context) return 'General Observatory';
    if (context.simulationSnapshot) return 'Live Simulation Values Attached';
    if (context.currentJourney?.stageTitle) {
      return `Journey Stage ${context.currentJourney.stageNumber ?? ''}`.trim();
    }
    if (context.selectedObject) return 'Celestial Object Attached';
    if (context.currentLesson) return 'Active Lesson Attached';
    return 'Page Context Attached';
  }, [context]);

  return (
    <div
      data-testid="abyss-ai-panel"
      className={cn(
        'relative isolate flex min-h-0 flex-col overflow-hidden bg-[#0B0F14] text-[#F1E9D8]',
        mode === 'drawer'
          ? 'h-full border-l border-[#F1E9D8]/12'
          : 'mx-auto h-[calc(100vh-8rem)] min-h-[560px] max-w-5xl rounded-[3px] border border-[#F1E9D8]/14'
      )}
    >
      {/* Header */}
      <header className="relative z-10 flex items-start justify-between gap-3 border-b border-[#F1E9D8]/12 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-[#62C7D6]/35 bg-[#62C7D6]/10 text-[#8AD6E2]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 border border-[#0B0F14] bg-[#62C7D6]"
            />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[#8AD6E2] uppercase">
              <span className="truncate">
                {isUnconfigured && demoModeEnabled
                  ? 'Local Demo Mode (Not Live Model)'
                  : `OpenRouter · ${serviceStatus?.model ?? OPENROUTER_PRIMARY_MODEL}`}
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
              Abyss AI
            </h2>
            <p className="mt-0.5 text-sm leading-snug text-[#96A1AA]">
              Your contextual astronomy guide for concepts, objects, and lab results.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearMessages}
              aria-label="Clear conversation"
              title="Clear conversation"
              className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-[#F1E9D8]/14 px-2.5 text-xs text-[#96A1AA] transition-colors hover:border-[#E3A64B]/50 hover:text-[#F1E9D8]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
          {mode === 'drawer' && onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close Abyss AI drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#F1E9D8]/14 text-[#96A1AA] transition-colors hover:border-[#E3A64B]/50 hover:text-[#F1E9D8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Conversation History Bar (Authenticated) or Quiet Sign-In Hint (Guest) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1E9D8]/10 bg-[#0D1318] px-5 py-2.5 text-[11px]">
        {isAuthenticated ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <History className="h-3.5 w-3.5 shrink-0 text-[#E3A64B]" aria-hidden="true" />
              <select
                aria-label="Select saved conversation"
                value={activeChatSessionId ?? ''}
                disabled={chatSessionsLoading}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    onStartNewChatSession?.();
                  } else {
                    void onSelectChatSession?.(val);
                  }
                }}
                className="abyss-field min-w-0 flex-1 truncate rounded-[2px] px-2.5 py-1.5 text-xs text-[#F1E9D8]"
              >
                <option value="">New conversation (auto-saved)</option>
                {chatSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {onStartNewChatSession && (
                <button
                  type="button"
                  onClick={onStartNewChatSession}
                  aria-label="Start new conversation"
                  title="New conversation"
                  className="inline-flex h-8 items-center gap-1 rounded-[2px] border border-[#F1E9D8]/14 px-2.5 text-xs text-[#F1E9D8] transition-colors hover:border-[#E3A64B]/50"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>New</span>
                </button>
              )}
              {activeChatSessionId && onDeleteChatSession && (
                <button
                  type="button"
                  onClick={() => void onDeleteChatSession(activeChatSessionId)}
                  aria-label="Delete saved conversation"
                  title="Delete saved conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#F1E9D8]/14 text-[#96A1AA] transition-colors hover:border-[#E0797B]/50 hover:text-[#E0797B]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex w-full items-center justify-between gap-2 text-[#96A1AA]">
            <span>Guest session (not saved across devices)</span>
            <Link
              href="/auth"
              onClick={onCloseDrawer}
              className="border border-[#62C7D6]/30 px-2.5 py-1 font-medium whitespace-nowrap text-[#8AD6E2] transition-colors hover:border-[#62C7D6]/60 hover:text-[#F1E9D8]"
            >
              Sign in to save
            </Link>
          </div>
        )}
      </div>

      {/* Difficulty Selector & Active Context */}
      <div className="relative z-10 space-y-3 border-b border-[#F1E9D8]/10 bg-[#0B0F14] px-5 py-3.5">
        {onChangeDifficulty && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#96A1AA]">
              <Compass className="h-3.5 w-3.5 text-[#8AD6E2]" aria-hidden="true" />
              Explanation depth
            </span>
            <SegmentedControl
              label="Select explanation difficulty level"
              value={difficulty ?? DIFFICULTY_LEVELS[0]}
              onValueChange={(next) => onChangeDifficulty(next)}
              size="sm"
              options={DIFFICULTY_LEVELS.map((level) => ({
                value: level,
                label: level,
              }))}
            />
          </div>
        )}

        {context && (
          <div
            data-testid="abyss-ai-context-strip"
            className="rounded-[2px] border border-[#F1E9D8]/10 border-l-2 border-l-[#E3A64B]/70 bg-[#0D1318] px-4 py-3 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-[#F1E9D8]">
                <span
                  className="h-1.5 w-1.5 shrink-0 bg-[#62C7D6]"
                  aria-hidden="true"
                />
                <span className="truncate">Active Context: {context.title}</span>
              </span>
              <span className="inline-flex shrink-0 items-center border border-[#E3A64B]/30 bg-[#E3A64B]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#E8BE7E]">
                {contextTag}
              </span>
            </div>
            {context.simulationSnapshot && (
              <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-[#8AD6E2] tabular-nums">
                {Object.entries(context.simulationSnapshot.computedResults)
                  .slice(0, 3)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </p>
            )}
            {context.currentLesson && (
              <p className="mt-1.5 text-xs leading-relaxed text-[#96A1AA]">
                {context.currentLesson.category ?? 'Lesson'}
                {context.currentLesson.difficulty
                  ? ` · ${context.currentLesson.difficulty}`
                  : ''}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Unconfigured OPENROUTER_API_KEY Developer Setup & Explicit Demo Fallback Banner */}
      {isUnconfigured && (
        <div
          data-testid="abyss-ai-setup-banner"
          className="relative z-10 border-b border-[#E3A64B]/25 bg-[#E3A64B]/[0.06] px-5 py-3.5 text-xs leading-relaxed"
        >
          <div className="flex items-start gap-2.5">
            <KeyRound
              className="mt-0.5 h-4 w-4 shrink-0 text-[#E3A64B]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-medium text-[#F1E9D8]">
                {demoModeEnabled
                  ? 'Local Demo Mode Active (Explicit Preview — Not Live OpenRouter)'
                  : 'OpenRouter API Key Not Configured'}
              </p>
              <p className="text-[#96A1AA]">
                Set <code className="font-mono text-[#E3A64B]">OPENROUTER_API_KEY</code> in your
                server environment to connect{' '}
                <code className="font-mono text-[#8AD6E2]">
                  {serviceStatus?.model ?? OPENROUTER_PRIMARY_MODEL}
                </code>{' '}
                via{' '}
                <code className="font-mono text-[#96A1AA]">POST /api/ai/chat</code>.
              </p>
              {onToggleDemoMode && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleDemoMode(!demoModeEnabled)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-[11px] font-medium transition-colors',
                      demoModeEnabled
                        ? 'border-[#62C7D6]/45 bg-[#62C7D6]/10 text-[#8AD6E2]'
                        : 'border-[#F1E9D8]/18 text-[#F1E9D8] hover:border-[#E3A64B]/55'
                    )}
                  >
                    <FlaskConical className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {demoModeEnabled
                        ? 'Disable Local Demo Mode'
                        : 'Enable Local Demo Mode'}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Conversation Transcript */}
      <div
        ref={transcriptRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-busy={isLoading}
        aria-label="Abyss AI conversation transcript"
        className="relative z-10 min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messages.length === 0 ? (
          <div className="space-y-5 py-1">
            <div className="abyss-message-enter rounded-[2px] border border-[#F1E9D8]/12 bg-[#0D1318] p-5">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-[#62C7D6]/35 bg-[#62C7D6]/10 text-[#8AD6E2]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base leading-snug font-normal tracking-[-0.01em] text-[#F1E9D8]">
                    Ask your astronomy guide
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#C9C6B8]">
                    Hi, I&apos;m{' '}
                    <strong className="font-semibold text-[#F1E9D8]">Abyss AI</strong>. Ask me
                    about what you&apos;re exploring right now, why a simulation behaves the
                    way it does, or any astronomy concept at your chosen difficulty level.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="atlas-kicker mb-2.5 flex items-center gap-2">
                <MessageSquare className="h-3.5 w-3.5 text-[#E3A64B]" aria-hidden="true" />
                Suggested questions
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void submitMessage(prompt)}
                    className="group flex h-full items-start gap-2.5 rounded-[2px] border border-[#F1E9D8]/10 bg-[#0D1318] px-4 py-3 text-left text-sm leading-relaxed text-[#E9E2D3] transition-colors hover:border-[#E3A64B]/45 disabled:opacity-50"
                  >
                    <Sparkles
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8AD6E2] transition-colors group-hover:text-[#E8BE7E]"
                      aria-hidden="true"
                    />
                    <span className="flex-1">{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const timeLabel = formatMessageTime(msg.timestamp);
            return (
              <div
                key={msg.id}
                data-testid={`chat-message-${msg.role}`}
                className={cn(
                  'abyss-message-enter flex flex-col gap-1.5',
                  isUser ? 'items-end' : 'items-start'
                )}
              >
                <div
                  className={cn(
                    'flex w-full items-end gap-2.5',
                    isUser ? 'flex-row-reverse' : 'flex-row'
                  )}
                >
                  {!isUser && <AssistantGlyph />}
                  <div
                    className={cn(
                      'max-w-[86%] rounded-[2px] px-4 py-3 text-sm leading-relaxed sm:max-w-[82%]',
                      isUser
                        ? 'border border-[#E3A64B]/30 bg-[#1B242E] text-[#F1E9D8]'
                        : 'border border-[#F1E9D8]/12 border-l-2 border-l-[#62C7D6]/60 bg-[#0D1318] text-[#F1E9D8]'
                    )}
                  >
                    {!isUser && msg.isDemo && (
                      <p className="mb-2 border-b border-[#E3A64B]/25 pb-1.5 font-mono text-[11px] font-semibold text-[#E3A64B]">
                        LOCAL DEMO RESPONSE · Not generated by live OpenRouter model
                      </p>
                    )}
                    {!isUser ? (
                      <div className="abyss-chat-content">
                        <AbyssMarkdown content={msg.content} />
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </div>

                <span
                  className={cn(
                    'flex flex-wrap items-center gap-1.5 px-1 font-mono text-[11px] text-[#7C8892]',
                    isUser ? 'justify-end' : 'pl-10'
                  )}
                >
                  <span>
                    {isUser
                      ? 'You'
                      : msg.isDemo
                        ? 'Abyss AI (Local Demo)'
                        : 'Abyss AI'}
                  </span>
                  {!isUser && !msg.isDemo && msg.model && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="max-w-[210px] truncate">{msg.model}</span>
                    </>
                  )}
                  {msg.contextTitle && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="max-w-[210px] truncate">{msg.contextTitle}</span>
                    </>
                  )}
                  {timeLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <time dateTime={msg.timestamp}>{timeLabel}</time>
                    </>
                  )}
                </span>
              </div>
            );
          })
        )}

        {isLoading && <CompanionLoadingIndicator />}

        {normalizedError && (
          <div
            role="alert"
            data-testid="abyss-ai-error"
            className="abyss-message-enter space-y-3 rounded-[2px] border border-[#E0797B]/35 bg-[#E0797B]/10 p-4 text-sm leading-relaxed text-[#F1E9D8]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#E0797B]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium text-[#F1E9D8]">{normalizedError.message}</p>
                {normalizedError.setupHint && (
                  <p className="text-xs leading-relaxed text-[#C9C6B8]">
                    {normalizedError.setupHint}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pl-6">
              {canRetry &&
                onRetryLastMessage &&
                normalizedError.code !== 'MISSING_API_KEY' &&
                normalizedError.retryable !== false && (
                  <button
                    type="button"
                    onClick={() => void onRetryLastMessage()}
                    className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#F1E9D8]/20 px-3 py-1.5 text-xs font-medium text-[#F1E9D8] transition-colors hover:border-[#E3A64B]/55"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              {normalizedError.demoAvailable && onEnableDemoAndRetry && (
                <button
                  type="button"
                  onClick={() => void onEnableDemoAndRetry()}
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#E3A64B]/40 px-3 py-1.5 text-xs font-medium text-[#E8BE7E] transition-colors hover:border-[#E3A64B]/65"
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try Explicit Local Demo Mode</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 border-t border-[#F1E9D8]/12 bg-[#0D1318] px-4 py-4 sm:px-5"
      >
        {validationError && (
          <p
            role="alert"
            className="mb-2.5 rounded-[2px] border border-[#E0797B]/35 bg-[#E0797B]/10 px-3 py-2 text-xs text-[#F1E9D8]"
          >
            {validationError}
          </p>
        )}
        <div className="rounded-[2px] border border-[#F1E9D8]/14 bg-[#0B0F14] p-2 transition-colors focus-within:border-[#62C7D6]/60">
          <div className="flex items-end gap-2">
            <label htmlFor={`companion-input-${mode}`} className="sr-only">
              Ask Abyss AI an astronomy question
            </label>
            <textarea
              ref={textareaRef}
              id={`companion-input-${mode}`}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={handleKeyDown}
              maxLength={2000}
              placeholder="Ask Abyss AI..."
              className="max-h-40 min-h-[46px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-relaxed text-[#F1E9D8] placeholder:text-[#96A1AA] focus:outline-none"
            />
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading}
              aria-label="Send message to Abyss AI"
              className="h-[46px] shrink-0 rounded-[2px] px-4 text-sm"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] leading-relaxed text-[#7C8892]">
          <p>Press Enter to send · Shift+Enter for a new line</p>
          <p>Grounded in observatory data &amp; deterministic lab results.</p>
        </div>
      </form>
    </div>
  );
}
