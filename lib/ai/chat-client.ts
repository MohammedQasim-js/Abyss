import {
  MAX_HISTORY_MESSAGES,
  MAX_RATE_LIMIT_RETRIES,
  MAX_RETRY_AFTER_MS,
  UPSTREAM_TIMEOUT_MS,
} from '@/lib/ai/abyss-ai';
import type {
  CompanionContextPayload,
  CompanionMessage,
  LearningDifficulty,
} from '@/lib/types';

export const CHAT_API_ENDPOINT = '/api/ai/chat';

/**
 * Covers the server's worst-case bounded path: every attempt timing out plus
 * every retry delay, with a small transport buffer.
 */
export const CLIENT_CHAT_TIMEOUT_MS =
  (MAX_RATE_LIMIT_RETRIES + 1) * UPSTREAM_TIMEOUT_MS +
  MAX_RATE_LIMIT_RETRIES * MAX_RETRY_AFTER_MS +
  5000;

export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatClientErrorState {
  message: string;
  code?: string;
  retryable: boolean;
  setupHint?: string;
  demoAvailable?: boolean;
  status?: number;
}

export interface ChatCompletionSuccess {
  ok: true;
  reply: string;
  model?: string;
  isDemo: boolean;
}

export interface ChatCompletionFailure {
  ok: false;
  error: ChatClientErrorState;
}

export type ChatCompletionResult = ChatCompletionSuccess | ChatCompletionFailure;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function failure(error: ChatClientErrorState): ChatCompletionFailure {
  return { ok: false, error };
}

function cleanText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

function statusDefaults(status: number): {
  code: string;
  message: string;
  retryable: boolean;
} {
  if (status === 400) {
    return {
      code: 'INVALID_REQUEST',
      message:
        'Abyss AI could not process that request. Check your question and try again.',
      retryable: false,
    };
  }
  if (status === 401) {
    return {
      code: 'INVALID_API_KEY',
      message:
        'Abyss AI could not authenticate with the AI provider. Please check the server configuration.',
      retryable: false,
    };
  }
  if (status === 402 || status === 403) {
    return {
      code: 'ACCESS_BLOCKED',
      message:
        'Abyss AI access is currently blocked or the provider account limit was reached.',
      retryable: false,
    };
  }
  if (status === 404) {
    return {
      code: 'MODEL_UNAVAILABLE',
      message: 'The configured AI model is currently unavailable. Please try again later.',
      retryable: true,
    };
  }
  if (status === 408) {
    return {
      code: 'NETWORK_ERROR',
      message: 'Abyss AI timed out before completing the response. Please click Retry.',
      retryable: true,
    };
  }
  if (status === 429) {
    return {
      code: 'RATE_LIMITED',
      message:
        'Abyss AI is temporarily rate-limited. Wait a few seconds and click Retry.',
      retryable: true,
    };
  }
  if (status >= 500) {
    return {
      code: 'UPSTREAM_FAILURE',
      message:
        'The upstream AI provider encountered a temporary error. Please retry your question in a moment.',
      retryable: true,
    };
  }
  return {
    code: 'UPSTREAM_FAILURE',
    message: 'Abyss AI received an unexpected response. Please try again.',
    retryable: status >= 500,
  };
}

/**
 * Builds the bounded conversation history sent with a new request. On retries
 * the failed user message is already present in the transcript, so it is
 * removed here to avoid sending the same turn twice to the model.
 */
export function buildChatHistory(
  messages: readonly Pick<CompanionMessage, 'role' | 'content'>[],
  options?: { retryMessage?: string }
): ChatHistoryEntry[] {
  const source = [...messages];
  const retryMessage = options?.retryMessage?.trim();
  if (retryMessage) {
    const last = source[source.length - 1];
    if (last && last.role === 'user' && last.content.trim() === retryMessage) {
      source.pop();
    }
  }
  return source.slice(-MAX_HISTORY_MESSAGES).map(({ role, content }) => ({
    role,
    content,
  }));
}

/**
 * Normalizes either a successful API payload or an error envelope into a
 * predictable client result. Non-2xx payloads never leak raw provider bodies.
 */
export function parseChatResponsePayload(
  status: number,
  payload: unknown
): ChatCompletionResult {
  const record = isRecord(payload) ? payload : null;

  if (status >= 200 && status < 300) {
    const reply = typeof record?.reply === 'string' ? record.reply.trim() : '';
    if (!reply) {
      return failure({
        status,
        code: 'MALFORMED_RESPONSE',
        message:
          'Abyss AI received an empty or malformed response. Please click Retry.',
        retryable: true,
      });
    }
    return {
      ok: true,
      reply,
      model: cleanText(record?.model, 120),
      isDemo: record?.isDemo === true,
    };
  }

  const defaults = statusDefaults(status);
  const retryable =
    typeof record?.retryable === 'boolean' ? record.retryable : defaults.retryable;

  return failure({
    status,
    code: cleanText(record?.code, 64) ?? defaults.code,
    message: cleanText(record?.error, 800) ?? defaults.message,
    retryable,
    setupHint: cleanText(record?.setupHint, 600),
    demoAvailable:
      typeof record?.demoAvailable === 'boolean' ? record.demoAvailable : undefined,
  });
}

export interface ChatRequestInput {
  message: string;
  history: ChatHistoryEntry[];
  context: CompanionContextPayload;
  difficulty: LearningDifficulty;
  demoMode: boolean;
}

export interface ChatRequestOptions {
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
  timeoutMs?: number;
  endpoint?: string;
}

/**
 * Client transport for POST /api/ai/chat with a bounded timeout, external
 * cancellation for cleared/changed conversations, and safe non-JSON handling.
 */
export async function requestChatCompletion(
  input: ChatRequestInput,
  options?: ChatRequestOptions
): Promise<ChatCompletionResult> {
  const fetchFn = options?.fetchImpl ?? fetch;
  const timeoutMs =
    typeof options?.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : CLIENT_CHAT_TIMEOUT_MS;
  const externalSignal = options?.signal;

  if (externalSignal?.aborted) {
    const error = new Error('Request aborted');
    error.name = 'AbortError';
    throw error;
  }

  const controller = new AbortController();
  let timedOut = false;
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let response: Response;
    try {
      response = await fetchFn(options?.endpoint ?? CHAT_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: controller.signal,
      });
    } catch (error) {
      if (externalSignal?.aborted) throw error;
      return failure({
        code: 'NETWORK_ERROR',
        message: timedOut
          ? 'Abyss AI timed out while waiting for a response. Please click Retry.'
          : 'Network error while contacting Abyss AI. Check your connection and click Retry.',
        retryable: true,
      });
    }

    let text: string;
    try {
      text = await response.text();
    } catch (error) {
      if (externalSignal?.aborted) throw error;
      return failure({
        code: 'NETWORK_ERROR',
        message: timedOut
          ? 'Abyss AI timed out while reading the response. Please click Retry.'
          : 'Network error while reading the Abyss AI response. Check your connection and click Retry.',
        retryable: true,
      });
    }

    let payload: unknown;
    let parsedJson = false;
    if (text.trim()) {
      try {
        payload = JSON.parse(text) as unknown;
        parsedJson = true;
      } catch {
        parsedJson = false;
      }
    }

    if (!parsedJson && !response.ok) {
      const defaults = statusDefaults(response.status);
      return failure({
        status: response.status,
        code: defaults.code,
        message: defaults.message,
        retryable: defaults.retryable,
      });
    }

    return parseChatResponsePayload(response.status, parsedJson ? payload : undefined);
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export interface ChatRequestHandle {
  id: number;
  signal: AbortSignal;
  isCurrent: () => boolean;
  finish: () => void;
}

export interface ChatRequestGate {
  readonly loading: boolean;
  begin: () => ChatRequestHandle | null;
  cancel: () => void;
}

/**
 * Tracks a single in-flight chat or session-load request. `begin` prevents
 * overlapping loading states; `cancel` invalidates and aborts stale work so a
 * cleared or switched conversation cannot be overwritten by an old response.
 */
export function createChatRequestGate(): ChatRequestGate {
  let nextId = 0;
  let activeId = 0;
  let activeController: AbortController | null = null;

  const isCurrentId = (id: number) =>
    activeController !== null &&
    activeId === id &&
    !activeController.signal.aborted;

  return {
    get loading() {
      return activeController !== null;
    },
    begin() {
      if (activeController) return null;
      const id = ++nextId;
      const controller = new AbortController();
      activeId = id;
      activeController = controller;
      return {
        id,
        signal: controller.signal,
        isCurrent: () => isCurrentId(id),
        finish: () => {
          if (activeId === id && activeController === controller) {
            activeController = null;
            activeId = 0;
          }
        },
      };
    },
    cancel() {
      nextId += 1;
      if (!activeController) return;
      const controller = activeController;
      activeController = null;
      activeId = 0;
      controller.abort();
    },
  };
}

export const CHAT_PERSISTENCE_TIMEOUT_MS = 15000;

export interface ChatTurnPersistenceInput {
  existingSessionId: string | null;
  title: string;
  contextModule: string;
  contextSlug: string | null;
  user: { content: string; contextTitle?: string };
  assistant: {
    content: string;
    contextTitle?: string;
    model?: string;
    isDemo?: boolean;
  };
}

export interface ChatTurnPersistenceResult {
  ok: boolean;
  sessionId: string | null;
  createdSession: boolean;
  error?: string;
}

/**
 * Persists one completed user/assistant turn. If a new session is created but
 * appending messages fails, the created session ID is still returned so the
 * next turn appends to that session instead of creating an orphan duplicate.
 */
export async function persistChatTurn(
  input: ChatTurnPersistenceInput,
  options?: { fetchImpl?: typeof fetch; timeoutMs?: number }
): Promise<ChatTurnPersistenceResult> {
  const fetchFn = options?.fetchImpl ?? fetch;
  const timeoutMs =
    typeof options?.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : CHAT_PERSISTENCE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let sessionId = input.existingSessionId;
  let createdSession = false;

  try {
    if (!sessionId) {
      const createRes = await fetchFn('/api/account/chat-sessions', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: (input.title.trim() || input.user.content.trim() || 'Observatory Conversation').slice(
            0,
            160
          ),
          context_module: input.contextModule.trim().slice(0, 40) || 'explorer',
          context_slug: input.contextSlug ? input.contextSlug.slice(0, 120) : null,
        }),
        signal: controller.signal,
      });
      if (!createRes.ok) {
        return {
          ok: false,
          sessionId: null,
          createdSession: false,
          error: 'create_failed',
        };
      }
      let created: unknown;
      try {
        created = (await createRes.json()) as unknown;
      } catch {
        return {
          ok: false,
          sessionId: null,
          createdSession: false,
          error: 'create_malformed',
        };
      }
      const createdId =
        isRecord(created) && isRecord(created.session)
          ? cleanText(created.session.id, 120)
          : undefined;
      if (!createdId) {
        return {
          ok: false,
          sessionId: null,
          createdSession: false,
          error: 'create_malformed',
        };
      }
      sessionId = createdId;
      createdSession = true;
    }

    const appendRes = await fetchFn(
      `/api/account/chat-sessions/${encodeURIComponent(sessionId)}`,
      {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: input.user.content,
              contextTitle: input.user.contextTitle,
            },
            {
              role: 'assistant',
              content: input.assistant.content,
              contextTitle: input.assistant.contextTitle,
              model: input.assistant.model,
              isDemo: input.assistant.isDemo,
            },
          ],
        }),
        signal: controller.signal,
      }
    );

    if (!appendRes.ok) {
      return {
        ok: false,
        sessionId,
        createdSession,
        error: 'append_failed',
      };
    }

    return { ok: true, sessionId, createdSession };
  } catch {
    return {
      ok: false,
      sessionId,
      createdSession,
      error: 'network_error',
    };
  } finally {
    clearTimeout(timer);
  }
}
