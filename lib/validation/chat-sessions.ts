import type { ModuleId } from '@/lib/types';
import {
  hasKey,
  hasOnlyKeys,
  isBoundedString,
  isPlainObject,
  type ValidationResult,
} from '@/lib/validation/core';

export const MAX_CHAT_TITLE_LENGTH = 160;
export const MAX_CHAT_CONTEXT_SLUG_LENGTH = 120;
export const MAX_CHAT_MESSAGES_PER_APPEND = 4;
export const MAX_CHAT_MESSAGE_LENGTH = 12000;
export const MAX_CHAT_CONTEXT_TITLE_LENGTH = 160;
export const MAX_CHAT_MODEL_LENGTH = 120;

const CHAT_SESSION_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MODULE_IDS: readonly ModuleId[] = [
  'explorer',
  'physics',
  'journeys',
  'hub',
  'companion',
];

const CREATE_KEYS = ['title', 'context_module', 'context_slug'] as const;
const MESSAGE_KEYS = ['role', 'content', 'contextTitle', 'model', 'isDemo'] as const;

export function isValidChatSessionId(raw: unknown): raw is string {
  return typeof raw === 'string' && CHAT_SESSION_UUID_PATTERN.test(raw);
}

export interface ValidatedChatSessionCreate {
  title: string;
  context_module: ModuleId;
  context_slug: string | null;
}

export function validateCreateChatSessionPayload(
  raw: unknown
): ValidationResult<ValidatedChatSessionCreate> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid JSON payload.' };
  }
  if (!hasOnlyKeys(raw, CREATE_KEYS)) {
    return { ok: false, error: 'Unknown chat session field.' };
  }

  let title = 'Observatory Conversation';
  if (hasKey(raw, 'title')) {
    if (!isBoundedString(raw.title, MAX_CHAT_TITLE_LENGTH, { allowEmpty: true, trim: true })) {
      return { ok: false, error: 'Chat title must be text of 160 characters or fewer.' };
    }
    const trimmed = raw.title.trim();
    title = trimmed || 'Observatory Conversation';
  }

  let contextModule: ModuleId = 'explorer';
  if (hasKey(raw, 'context_module')) {
    if (typeof raw.context_module !== 'string') {
      return { ok: false, error: 'Invalid context module.' };
    }
    const trimmed = raw.context_module.trim();
    if (trimmed) {
      if (!(MODULE_IDS as readonly string[]).includes(trimmed)) {
        return { ok: false, error: 'Invalid context module.' };
      }
      contextModule = trimmed as ModuleId;
    }
  }

  let contextSlug: string | null = null;
  if (hasKey(raw, 'context_slug') && raw.context_slug !== null && raw.context_slug !== undefined) {
    if (!isBoundedString(raw.context_slug, MAX_CHAT_CONTEXT_SLUG_LENGTH, {
      allowEmpty: true,
      trim: true,
    })) {
      return { ok: false, error: 'Invalid context slug.' };
    }
    contextSlug = raw.context_slug.trim() || null;
  }

  return {
    ok: true,
    data: {
      title,
      context_module: contextModule,
      context_slug: contextSlug,
    },
  };
}

export interface ValidatedChatMessageAppend {
  role: 'user' | 'assistant';
  content: string;
  context_title: string | null;
  model: string | null;
  is_demo: boolean;
}

export function validateAppendChatMessagesPayload(
  raw: unknown
): ValidationResult<ValidatedChatMessageAppend[]> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: 'Invalid JSON payload.' };
  }
  if (!hasOnlyKeys(raw, ['messages'])) {
    return { ok: false, error: 'Unknown chat message payload field.' };
  }
  const messages = raw.messages;
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_CHAT_MESSAGES_PER_APPEND
  ) {
    return { ok: false, error: 'Expected 1 to 4 messages to append.' };
  }

  const rows: ValidatedChatMessageAppend[] = [];
  for (const rawMessage of messages) {
    if (!isPlainObject(rawMessage) || !hasOnlyKeys(rawMessage, MESSAGE_KEYS)) {
      return { ok: false, error: 'Invalid message entry.' };
    }
    if (rawMessage.role !== 'user' && rawMessage.role !== 'assistant') {
      return { ok: false, error: 'Invalid message role.' };
    }
    if (typeof rawMessage.content !== 'string' || !rawMessage.content.trim()) {
      return { ok: false, error: 'Message content cannot be empty.' };
    }
    if (rawMessage.content.length > MAX_CHAT_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: `Message content must be ${MAX_CHAT_MESSAGE_LENGTH} characters or fewer.`,
      };
    }

    let contextTitle: string | null = null;
    if (hasKey(rawMessage, 'contextTitle') && rawMessage.contextTitle !== null && rawMessage.contextTitle !== undefined) {
      if (
        !isBoundedString(rawMessage.contextTitle, MAX_CHAT_CONTEXT_TITLE_LENGTH, {
          trim: true,
        })
      ) {
        return { ok: false, error: 'Invalid message context title.' };
      }
      contextTitle = rawMessage.contextTitle.trim();
    }

    let model: string | null = null;
    if (hasKey(rawMessage, 'model') && rawMessage.model !== null && rawMessage.model !== undefined) {
      if (!isBoundedString(rawMessage.model, MAX_CHAT_MODEL_LENGTH, { trim: true })) {
        return { ok: false, error: 'Invalid message model.' };
      }
      model = rawMessage.model.trim();
    }

    let isDemo = false;
    if (hasKey(rawMessage, 'isDemo') && rawMessage.isDemo !== undefined) {
      if (typeof rawMessage.isDemo !== 'boolean') {
        return { ok: false, error: 'Invalid message demo flag.' };
      }
      isDemo = rawMessage.isDemo;
    }

    rows.push({
      role: rawMessage.role,
      content: rawMessage.content,
      context_title: contextTitle,
      model,
      is_demo: isDemo,
    });
  }

  return { ok: true, data: rows };
}
