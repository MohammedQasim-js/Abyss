import { OPENROUTER_MODEL } from '@/lib/ai/abyss-ai';

const PLACEHOLDER_MODELS = new Set(['your_model_here', 'replace_me']);

/**
 * Resolves the server-side OpenRouter model identifier.
 * Import this module only from server routes or server-only code; never read
 * server configuration from client components.
 */
export function getOpenRouterModel(
  rawModel: string | undefined = process.env.OPENROUTER_MODEL
): string {
  const trimmed = typeof rawModel === 'string' ? rawModel.trim() : '';
  if (!trimmed || PLACEHOLDER_MODELS.has(trimmed.toLowerCase())) {
    return OPENROUTER_MODEL;
  }
  return trimmed;
}
