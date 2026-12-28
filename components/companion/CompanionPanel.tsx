'use client';

import * as React from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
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
import { DEFAULT_ABYSS_SUGGESTED_PROMPTS } from '@/lib/ai/abyss-ai';
import type {
  CompanionContextPayload,
  CompanionMessage,
  LearningDifficulty,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button, SegmentedControl } from '@/components/ui';
import { useAbyssMotionPreference } from '@/components/motion/Reveal';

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

function AssistantGlyph({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#50C6E8] text-white shadow-[0_0_22px_-8px_rgba(109,74,255,0.95)]',
        className
      )}
      aria-hidden="true"
    >
      <Sparkles className="h-3.5 w-3.5" />
    </span>
  );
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
        'relative isolate flex min-h-0 flex-col overflow-hidden text-[#F5F4FF]',
        mode === 'drawer'
          ? 'h-full bg-[#070A1A]/88 backdrop-blur-2xl'
          : 'abyss-card abyss-border-glow mx-auto h-[calc(100vh-8rem)] min-h-[560px] max-w-5xl rounded-[28px] bg-[#070A1A]/92'
      )}
    >
      {/* Ambient violet / cyan lighting */}
      <div
        aria-hidden="true"
        className="abyss-animate-glow pointer-events-none absolute -top-28 -right-20 h-72 w-72 rounded-full bg-[#6D4AFF]/25 blur-[105px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-20"
      />

      {/* Header */}
      <header className="relative z-10 flex items-start justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#50C6E8] text-white shadow-[0_0_30px_-6px_rgba(109,74,255,0.95)]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="abyss-ring-pulse absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-[#070A1A] bg-[#50C6E8]"
            />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[#50C6E8] uppercase">
              <span className="truncate">
                {isUnconfigured && demoModeEnabled
                  ? 'Local Demo Mode (Not Live Model)'
                  : 'OpenRouter · Meta Muse Ember 1.1'}
              </span>
            </div>
            <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#F5F4FF]">
              Abyss AI
            </h2>
            <p className="mt-0.5 text-sm leading-snug text-[#A5A7C4]">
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
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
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
              className="abyss-neumo abyss-neumo-hover inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#A5A7C4] transition-colors hover:text-[#F5F4FF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      {/* Conversation History Bar (Authenticated) or Quiet Sign-In Hint (Guest) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/8 bg-[#050711]/45 px-5 py-2.5 text-[11px] backdrop-blur-md">
        {isAuthenticated ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <History className="h-3.5 w-3.5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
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
                className="abyss-field min-w-0 flex-1 truncate rounded-lg px-2.5 py-1.5 text-xs text-[#F5F4FF]"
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
                  className="abyss-neumo abyss-neumo-hover inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs text-[#F5F4FF]"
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
                  className="abyss-neumo abyss-neumo-hover inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A5A7C4] hover:text-rose-300"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex w-full items-center justify-between gap-2 text-[#A5A7C4]">
            <span>Guest session (not saved across devices)</span>
            <Link
              href="/auth"
              onClick={onCloseDrawer}
              className="abyss-pill rounded-full px-2.5 py-1 font-medium whitespace-nowrap text-[#7FD8F0] transition-colors hover:border-[#50C6E8]/45 hover:text-white"
            >
              Sign in to save
            </Link>
          </div>
        )}
      </div>

      {/* Difficulty Selector & Active Context */}
      <div className="relative z-10 space-y-3 border-b border-white/8 bg-[#050711]/30 px-5 py-3.5">
        {onChangeDifficulty && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A5A7C4]">
              <Compass className="h-3.5 w-3.5 text-[#7FD8F0]" aria-hidden="true" />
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
            className="relative overflow-hidden rounded-2xl border border-[#A78BFA]/20 bg-[#0B0E22]/70 px-4 py-3 text-xs shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-md"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-8 h-24 w-24 rounded-full bg-[#6D4AFF]/20 blur-[40px]"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-[#F5F4FF]">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#50C6E8] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#50C6E8]" />
                </span>
                <span className="truncate">Active Context: {context.title}</span>
              </span>
              <span className="inline-flex shrink-0 items-center rounded-full border border-[#A78BFA]/25 bg-[#6D4AFF]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
                {contextTag}
              </span>
            </div>
            {context.simulationSnapshot && (
              <p className="relative mt-1.5 font-mono text-[11px] leading-relaxed text-[#7FD8F0] tabular-nums">
                {Object.entries(context.simulationSnapshot.computedResults)
                  .slice(0, 3)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </p>
            )}
            {context.currentLesson && (
              <p className="relative mt-1.5 text-xs leading-relaxed text-[#A5A7C4]">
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
          className="relative z-10 border-b border-[#E5A952]/25 bg-[#E5A952]/[0.06] px-5 py-3.5 text-xs leading-relaxed"
        >
          <div className="flex items-start gap-2.5">
            <KeyRound
              className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A952]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm font-medium text-[#F5F4FF]">
                {demoModeEnabled
                  ? 'Local Demo Mode Active (Explicit Preview — Not Live OpenRouter)'
                  : 'OpenRouter API Key Not Configured'}
              </p>
              <p className="text-[#A5A7C4]">
                Set <code className="font-mono text-[#E5A952]">OPENROUTER_API_KEY</code> in your
                server environment to connect{' '}
                <code className="font-mono text-[#50C6E8]">meta/muse-ember-1.1:free</code> via{' '}
                <code className="font-mono text-[#A5A7C4]">POST /api/ai/chat</code>.
              </p>
              {onToggleDemoMode && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleDemoMode(!demoModeEnabled)}
                    className={cn(
                      'abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors',
                      demoModeEnabled
                        ? 'border-[#50C6E8]/45 text-[#7FD8F0]'
                        : 'text-[#F5F4FF] hover:border-[#E5A952]/55'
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
            <div className="abyss-message-enter relative overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-br from-[#12152F]/90 via-[#0D1023]/85 to-[#090B1B]/90 p-5 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full bg-[#6D4AFF]/25 blur-[65px]"
              />
              <div className="relative flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D4AFF] via-[#8B5CF6] to-[#50C6E8] text-white shadow-[0_0_28px_-8px_rgba(109,74,255,0.95)]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-base font-semibold tracking-tight text-[#F5F4FF]">
                    Ask your astronomy guide
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B9BBD4]">
                    Hi, I&apos;m{' '}
                    <strong className="font-semibold text-[#F5F4FF]">Abyss AI</strong>. Ask me
                    about what you&apos;re exploring right now, why a simulation behaves the
                    way it does, or any astronomy concept at your chosen difficulty level.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2.5 flex items-center gap-2 text-sm font-medium tracking-[0.02em] text-[#F5F4FF]">
                <MessageSquare className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                Suggested questions
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void submitMessage(prompt)}
                    className="abyss-neumo abyss-neumo-hover group flex h-full items-start gap-2.5 rounded-2xl px-4 py-3 text-left text-sm leading-relaxed text-[#E8E6FA] transition-all duration-200 disabled:opacity-50"
                  >
                    <Sparkles
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7FD8F0] transition-colors group-hover:text-[#C4B5FD]"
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
                      'max-w-[86%] rounded-[20px] px-4 py-3 text-sm leading-relaxed shadow-[0_18px_44px_-26px_rgba(0,0,0,0.9)] sm:max-w-[82%]',
                      isUser
                        ? 'rounded-br-md border border-white/15 bg-gradient-to-br from-[#6D4AFF]/85 via-[#6D4AFF]/60 to-[#3D7CE8]/60 text-[#F5F4FF] backdrop-blur-md'
                        : 'rounded-bl-md border border-white/10 bg-[#101329]/80 text-[#F5F4FF] backdrop-blur-md'
                    )}
                  >
                    {!isUser && msg.isDemo && (
                      <p className="mb-2 border-b border-[#E5A952]/25 pb-1.5 font-mono text-[10px] font-semibold text-[#E5A952]">
                        LOCAL DEMO RESPONSE · Not generated by live OpenRouter model
                      </p>
                    )}
                    {!isUser ? (
                      <div className="abyss-chat-content">
                        <Markdown
                          components={{
                            a: ({ href, children }) => {
                              const safeHref =
                                typeof href === 'string' &&
                                (href.startsWith('https://') ||
                                  href.startsWith('http://'))
                                  ? href
                                  : undefined;
                              return safeHref ? (
                                <a
                                  href={safeHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#50C6E8] underline decoration-[#50C6E8]/40 underline-offset-2 transition-colors hover:text-[#7FD8F0]"
                                >
                                  {children}
                                </a>
                              ) : (
                                <span>{children}</span>
                              );
                            },
                          }}
                        >
                          {msg.content}
                        </Markdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </div>

                <span
                  className={cn(
                    'flex flex-wrap items-center gap-1.5 px-1 font-mono text-[10px] text-[#8F91AE]',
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

        {isLoading && (
          <div
            role="status"
            data-testid="abyss-ai-loading"
            className="abyss-message-enter flex items-start gap-2.5"
          >
            <AssistantGlyph />
            <div className="rounded-[20px] rounded-bl-md border border-white/10 bg-[#101329]/80 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-2.5 text-xs text-[#B9BBD4]">
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#7FD8F0]" />
                  <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
                  <span className="abyss-typing-dot h-1.5 w-1.5 rounded-full bg-[#50C6E8]" />
                </span>
                <span>Abyss AI is thinking through the astronomy...</span>
              </div>
            </div>
          </div>
        )}

        {normalizedError && (
          <div
            role="alert"
            data-testid="abyss-ai-error"
            className="abyss-message-enter space-y-3 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-4 text-sm leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium text-rose-100">{normalizedError.message}</p>
                {normalizedError.setupHint && (
                  <p className="text-xs leading-relaxed text-rose-200/85">
                    {normalizedError.setupHint}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pl-6">
              {canRetry &&
                onRetryLastMessage &&
                normalizedError.code !== 'MISSING_API_KEY' && (
                  <button
                    type="button"
                    onClick={() => void onRetryLastMessage()}
                    className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              {normalizedError.demoAvailable && onEnableDemoAndRetry && (
                <button
                  type="button"
                  onClick={() => void onEnableDemoAndRetry()}
                  className="abyss-neumo abyss-neumo-hover inline-flex items-center gap-1.5 rounded-lg border-[#E5A952]/40 px-3 py-1.5 text-xs font-medium text-[#F0C377] transition-colors hover:border-[#E5A952]/65"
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
        className="relative z-10 border-t border-white/10 bg-[#050711]/65 px-4 py-4 backdrop-blur-xl sm:px-5"
      >
        {validationError && (
          <p
            role="alert"
            className="mb-2.5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
          >
            {validationError}
          </p>
        )}
        <div className="rounded-[22px] border border-white/10 bg-[#0B0E22]/85 p-2 shadow-[0_20px_50px_-28px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md transition-colors focus-within:border-[#A78BFA]/45">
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
              className="max-h-40 min-h-[46px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm leading-relaxed text-[#F5F4FF] placeholder:text-[#A5A7C4]/60 focus:outline-none"
            />
            <Button
              type="submit"
              variant="primary"
              disabled={isLoading}
              aria-label="Send message to Abyss AI"
              className="h-[46px] shrink-0 rounded-xl px-4 text-sm"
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
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] leading-relaxed text-[#8F91AE]">
          <p>Press Enter to send · Shift+Enter for a new line</p>
          <p>Grounded in observatory data &amp; deterministic lab results.</p>
        </div>
      </form>
    </div>
  );
}
