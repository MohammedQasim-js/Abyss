'use client';

import * as React from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import {
  AlertCircle,
  FlaskConical,
  History,
  KeyRound,
  Loader2,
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
  const transcriptEndRef = React.useRef<HTMLDivElement | null>(null);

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

  React.useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading, normalizedError?.message]);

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
        'flex flex-col',
        mode === 'drawer'
          ? 'h-full bg-[#101329]'
          : 'mx-auto min-h-[calc(100vh-8rem)] max-w-4xl rounded-xl border border-[#A5A7C4]/15 bg-[#101329]'
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#A5A7C4]/15 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#50C6E8]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {isUnconfigured && demoModeEnabled
                ? 'Local Demo Mode (Not Live Model)'
                : 'OpenRouter · Meta Muse Ember 1.1'}
            </span>
          </div>
          <h2 className="mt-0.5 font-display text-lg font-semibold text-[#F5F4FF]">
            Abyss AI
          </h2>
          <p className="mt-0.5 text-xs text-[#A5A7C4]">
            Your astronomy learning companion for concepts, objects, and lab results.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={onClearMessages}
              aria-label="Clear conversation"
              title="Clear conversation"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] px-2.5 text-xs text-[#A5A7C4] transition-colors hover:border-[#A5A7C4]/40 hover:text-[#F5F4FF]"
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#A5A7C4]/20 bg-[#17182B] text-[#A5A7C4] transition-colors hover:border-[#A5A7C4]/40 hover:text-[#F5F4FF]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Saved Cloud Chat Sessions Bar (Authenticated) or Quiet Sign-In Hint (Guest) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A7C4]/14 bg-[#0D1023] px-5 py-2 text-[11px]">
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
                className="min-w-0 flex-1 truncate rounded-md border border-[#A5A7C4]/20 bg-[#17182B] px-2 py-1 text-[11px] text-[#F5F4FF] focus:border-[#6D4AFF] focus:outline-none"
              >
                <option value="">New conversation (auto-saved)</option>
                {chatSessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {onStartNewChatSession && (
                <button
                  type="button"
                  onClick={onStartNewChatSession}
                  aria-label="Start new conversation"
                  title="New conversation"
                  className="inline-flex h-6 items-center gap-1 rounded border border-[#A5A7C4]/20 bg-[#17182B] px-2 text-[11px] text-[#F5F4FF] hover:border-[#6D4AFF]"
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
                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#A5A7C4]/20 bg-[#17182B] text-[#A5A7C4] hover:border-rose-400/50 hover:text-rose-300"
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
              className="font-medium text-[#50C6E8] hover:text-[#F5F4FF] whitespace-nowrap"
            >
              Sign in to save
            </Link>
          </div>
        )}
      </div>

      {/* Difficulty Level Selector & Active Context Strip */}
      <div className="space-y-2.5 border-b border-[#A5A7C4]/15 bg-[#141730]/85 px-5 py-3">
        {onChangeDifficulty && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#A5A7C4]">
              Explanation depth
            </span>
            <div
              role="group"
              aria-label="Select explanation difficulty level"
              className="inline-flex items-center rounded-lg border border-[#A5A7C4]/18 bg-[#090B1B] p-0.5"
            >
              {DIFFICULTY_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={difficulty === level}
                  onClick={() => onChangeDifficulty(level)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap',
                    difficulty === level
                      ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                      : 'text-[#A5A7C4] hover:text-[#F5F4FF]'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        )}

        {context && (
          <div
            data-testid="abyss-ai-context-strip"
            className="rounded-lg border border-[#A5A7C4]/14 bg-[#0D1023] px-3 py-2 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-[#F5F4FF]">
                Active Context: {context.title}
              </span>
              <span className="font-mono text-[10px] text-[#A78BFA]">
                {contextTag}
              </span>
            </div>
            {context.simulationSnapshot && (
              <p className="mt-1 font-mono text-[11px] text-[#50C6E8] tabular-nums">
                {Object.entries(context.simulationSnapshot.computedResults)
                  .slice(0, 3)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Unconfigured OPENROUTER_API_KEY Developer Setup & Explicit Demo Fallback Banner */}
      {isUnconfigured && (
        <div
          data-testid="abyss-ai-setup-banner"
          className="border-b border-[#E5A952]/30 bg-[#E5A952]/10 px-5 py-3 text-xs leading-relaxed"
        >
          <div className="flex items-start gap-2.5">
            <KeyRound
              className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A952]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-medium text-[#F5F4FF]">
                {demoModeEnabled
                  ? 'Local Demo Mode Active (Explicit Preview — Not Live OpenRouter)'
                  : 'OpenRouter API Key Not Configured'}
              </p>
              <p className="text-[#A5A7C4]">
                Set <code className="font-mono text-[#E5A952]">OPENROUTER_API_KEY</code> in your
                server environment to connect <code className="font-mono text-[#50C6E8]">meta/muse-ember-1.1:free</code> via{' '}
                <code className="font-mono text-[#A5A7C4]">POST /api/ai/chat</code>.
              </p>
              {onToggleDemoMode && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleDemoMode(!demoModeEnabled)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                      demoModeEnabled
                        ? 'border-[#50C6E8]/50 bg-[#50C6E8]/15 text-[#50C6E8]'
                        : 'border-[#E5A952]/45 bg-[#17182B] text-[#F5F4FF] hover:border-[#E5A952]'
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
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.length === 0 ? (
          <div className="space-y-4 py-2">
            <p className="text-sm leading-relaxed text-[#A5A7C4]">
              Hi, I&apos;m <strong className="text-[#F5F4FF]">Abyss AI</strong>. Ask me about what
              you&apos;re exploring right now, why a simulation behaves the way it does, or any
              astronomy concept at your chosen difficulty level.
            </p>
            <div>
              <p className="mb-2.5 text-xs font-medium text-[#F5F4FF]">
                Suggested questions
              </p>
              <div className="flex flex-col gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void submitMessage(prompt)}
                    className="rounded-lg border border-[#A5A7C4]/18 bg-[#17182B] px-3.5 py-2.5 text-left text-xs leading-relaxed text-[#F5F4FF] transition-colors hover:border-[#6D4AFF] hover:bg-[#1C1E38] disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              data-testid={`chat-message-${msg.role}`}
              className={cn(
                'flex flex-col',
                msg.role === 'user' ? 'items-end' : 'items-start'
              )}
            >
              <div
                className={cn(
                  'max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed',
                  msg.role === 'user'
                    ? 'bg-[#6D4AFF] text-[#F5F4FF]'
                    : 'border border-[#A5A7C4]/16 bg-[#17182B] text-[#F5F4FF]'
                )}
              >
                {msg.role === 'assistant' && msg.isDemo && (
                  <p className="mb-2 border-b border-[#E5A952]/25 pb-1.5 font-mono text-[10px] font-semibold text-[#E5A952]">
                    LOCAL DEMO RESPONSE · Not generated by live OpenRouter model
                  </p>
                )}
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-li:my-0.5 prose-strong:text-[#F5F4FF] prose-code:text-[#50C6E8]">
                    <Markdown
                      components={{
                        a: ({ href, children }) => {
                          const safeHref =
                            typeof href === 'string' &&
                            (href.startsWith('https://') || href.startsWith('http://'))
                              ? href
                              : undefined;
                          return safeHref ? (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#50C6E8] underline"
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
              <span className="mt-1 font-mono text-[10px] text-[#A5A7C4]">
                {msg.role === 'user'
                  ? 'You'
                  : msg.isDemo
                    ? 'Abyss AI (Local Demo)'
                    : 'Abyss AI'}
                {msg.contextTitle ? ` · ${msg.contextTitle}` : ''}
              </span>
            </div>
          ))
        )}

        {isLoading && (
          <div
            role="status"
            data-testid="abyss-ai-loading"
            className="flex items-center gap-2.5 rounded-lg border border-[#50C6E8]/20 bg-[#141730] px-3.5 py-2.5 text-xs text-[#50C6E8]"
          >
            <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
            <span>Abyss AI is thinking through the astronomy...</span>
          </div>
        )}

        {normalizedError && (
          <div
            role="alert"
            data-testid="abyss-ai-error"
            className="space-y-2.5 rounded-xl border border-rose-400/35 bg-rose-500/10 p-4 text-xs leading-relaxed text-rose-100"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium text-rose-100">{normalizedError.message}</p>
                {normalizedError.setupHint && (
                  <p className="text-rose-200/85">{normalizedError.setupHint}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {canRetry && onRetryLastMessage && normalizedError.code !== 'MISSING_API_KEY' && (
                <button
                  type="button"
                  onClick={() => void onRetryLastMessage()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-rose-300/40 bg-[#17182B] px-3 py-1.5 text-xs font-medium text-[#F5F4FF] transition-colors hover:border-[#50C6E8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              )}
              {normalizedError.demoAvailable && onEnableDemoAndRetry && (
                <button
                  type="button"
                  onClick={() => void onEnableDemoAndRetry()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#E5A952]/50 bg-[#17182B] px-3 py-1.5 text-xs font-medium text-[#E5A952] transition-colors hover:bg-[#E5A952]/15"
                >
                  <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Try Explicit Local Demo Mode</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div ref={transcriptEndRef} />
      </div>

      {/* Input Composer */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#A5A7C4]/15 bg-[#090B1B]/80 px-5 py-4"
      >
        {validationError && (
          <p role="alert" className="mb-2 text-xs text-[#E5A7C4]">
            {validationError}
          </p>
        )}
        <div className="flex items-end gap-2.5">
          <label htmlFor={`companion-input-${mode}`} className="sr-only">
            Ask Abyss AI an astronomy question
          </label>
          <textarea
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
            className="max-h-28 min-h-[42px] flex-1 resize-none rounded-lg border border-[#A5A7C4]/25 bg-[#17182B] px-3.5 py-2.5 text-sm text-[#F5F4FF] placeholder-[#A5A7C4]/70 focus:border-[#6D4AFF] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isLoading}
            aria-label="Send message to Abyss AI"
            className="inline-flex h-[42px] items-center gap-2 rounded-lg bg-[#6D4AFF] px-4 text-xs font-medium text-[#F5F4FF] transition-colors hover:bg-[#5B38EE] disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Send</span>
          </button>
        </div>
        <p className="mt-2 text-[10px] text-[#A5A7C4]/75">
          Press Enter to send · Shift+Enter for a new line · Grounded in observatory data &amp; deterministic lab results.
        </p>
      </form>
    </div>
  );
}
