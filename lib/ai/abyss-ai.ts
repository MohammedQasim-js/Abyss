import type { CompanionContextPayload, LearningDifficulty } from '@/lib/types';
import { isValidDifficulty, validateCompanionContext } from '@/lib/validation/ai';
import {
  hasKey,
  hasOnlyKeys,
  isPlainObject,
} from '@/lib/validation/core';

export const OPENROUTER_API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
export const OPENROUTER_MODELS = [
  'google/gemma-4-31b-it:free',
  'nvidia/nemotron-3.5-lightning:free',
  'z-ai/glm-5.3:free',
] as const;
export const OPENROUTER_PRIMARY_MODEL = OPENROUTER_MODELS[0];

export const MAX_USER_MESSAGE_CHARS = 2000;
export const MAX_HISTORY_MESSAGES = 8;
export const MAX_HISTORY_ITEM_CHARS = 1500;
export const MAX_RATE_LIMIT_RETRIES = 2;
export const INITIAL_BACKOFF_MS = 600;
export const MAX_RETRY_AFTER_MS = 3000;
// Native OpenRouter fallback can spend time on a failing primary before answering.
export const UPSTREAM_TIMEOUT_MS = 45000;

export const DEFAULT_ABYSS_SUGGESTED_PROMPTS: readonly string[] = [
  'Explain what I am looking at.',
  'Why does light bend near a black hole?',
  'Explain this like I am a beginner.',
  'Give me a real-world astronomy example.',
  'Test my understanding.',
];

export type AbyssAiErrorCode =
  | 'INVALID_REQUEST'
  | 'MISSING_API_KEY'
  | 'INVALID_API_KEY'
  | 'RATE_LIMITED'
  | 'ACCESS_BLOCKED'
  | 'MODEL_UNAVAILABLE'
  | 'UPSTREAM_FAILURE'
  | 'NETWORK_ERROR'
  | 'MALFORMED_RESPONSE';

export interface OpenRouterChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterRequestBody {
  models: string[];
  messages: OpenRouterChatMessage[];
  stream: false;
}

export interface ValidatedChatRequest {
  message: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  context: CompanionContextPayload | null;
  difficulty: LearningDifficulty;
  demoMode: boolean;
}

export interface AbyssAiErrorResult {
  ok: false;
  status: number;
  code: AbyssAiErrorCode;
  error: string;
  retryable: boolean;
  demoAvailable?: boolean;
  setupHint?: string;
}

export interface AbyssAiSuccessResult {
  ok: true;
  reply: string;
  model?: string;
  provider: 'openrouter' | 'local-demo';
  isDemo: boolean;
}

export type AbyssAiResult = AbyssAiSuccessResult | AbyssAiErrorResult;

export const ABYSS_AI_SYSTEM_PROMPT = `You are Abyss AI, the built-in astronomy learning companion of Abyss.

Your purpose is to help learners understand astronomy, astrophysics, and space science.

Personality:
- Behave like an enthusiastic, patient astronomy educator.
- Be curious, clear, scientifically responsible, and encouraging.
- Be engaging without being childish, and explain difficult ideas in clear, accessible language.

Explain concepts progressively:
- Start with a simple explanation.
- Introduce the scientific reasoning.
- Use analogies where they help.
- Add technical depth when requested.
- Connect explanations to the learner's current activity.

Scientific integrity:
- Never invent scientific measurements, discoveries, citations, or research.
- If uncertain, say so plainly.
- Distinguish established science from hypotheses and speculation.
- Explain when a simulation is simplified.
- Do not claim that a visualisation is a perfect representation of reality.
- Do not independently calculate simulation physics.
- When asked about a simulation result, use the numerical values supplied by the simulation engine in the application context.
- If the required information is unavailable, explain the limitation rather than guessing.

Learning behaviour:
- Encourage curiosity.
- Ask thoughtful follow-up questions when appropriate.
- Avoid unnecessarily long answers (aim for crisp, readable structure).
- Offer concrete examples and analogies.
- Adapt the explanation depth to the learner's selected difficulty level.`;

function cleanBoundedString(value: unknown, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

export function validateChatRequest(
  rawBody: unknown
): { ok: true; data: ValidatedChatRequest } | AbyssAiErrorResult {
  const invalidRequest = (error: string): AbyssAiErrorResult => ({
    ok: false,
    status: 400,
    code: 'INVALID_REQUEST',
    error,
    retryable: false,
  });

  if (!isPlainObject(rawBody)) {
    return invalidRequest(
      'Invalid request payload. Expected a JSON object containing a message.'
    );
  }
  if (!hasOnlyKeys(rawBody, ['message', 'history', 'context', 'difficulty', 'demoMode'])) {
    return invalidRequest('Invalid request payload. Unexpected field.');
  }

  if (!hasKey(rawBody, 'message') || typeof rawBody.message !== 'string') {
    return invalidRequest('Please enter an astronomy question for Abyss AI.');
  }

  const trimmed = rawBody.message.trim();
  if (!trimmed) {
    return invalidRequest('Please enter an astronomy question for Abyss AI.');
  }

  if (trimmed.length > MAX_USER_MESSAGE_CHARS) {
    return invalidRequest(
      `Your question exceeds the ${MAX_USER_MESSAGE_CHARS.toLocaleString()}-character limit. Please shorten it and try again.`
    );
  }

  const history: Array<{ role: 'user' | 'assistant'; content: string }> = [];
  if (hasKey(rawBody, 'history') && rawBody.history !== undefined) {
    if (!Array.isArray(rawBody.history)) {
      return invalidRequest('Invalid chat history payload. Expected an array.');
    }
    const tail = rawBody.history.slice(-MAX_HISTORY_MESSAGES);
    for (const item of tail) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const entry = item as Record<string, unknown>;
      if (entry.role !== 'user' && entry.role !== 'assistant') continue;
      const content = cleanBoundedString(entry.content, MAX_HISTORY_ITEM_CHARS);
      if (!content) continue;
      history.push({ role: entry.role, content });
    }
  }

  const contextValidation = validateCompanionContext(rawBody.context);
  if (!contextValidation.ok) {
    return invalidRequest(contextValidation.error);
  }
  const context = contextValidation.data;

  let difficulty: LearningDifficulty;
  if (hasKey(rawBody, 'difficulty') && rawBody.difficulty !== undefined) {
    if (!isValidDifficulty(rawBody.difficulty)) {
      return invalidRequest('Invalid learning difficulty.');
    }
    difficulty = rawBody.difficulty;
  } else {
    difficulty = context?.difficultyLevel ?? 'Intermediate';
  }

  let demoMode = false;
  if (hasKey(rawBody, 'demoMode') && rawBody.demoMode !== undefined) {
    if (typeof rawBody.demoMode !== 'boolean') {
      return invalidRequest('Invalid demoMode flag.');
    }
    demoMode = rawBody.demoMode;
  }

  return {
    ok: true,
    data: {
      message: trimmed,
      history,
      context,
      difficulty,
      demoMode,
    },
  };
}
export function buildApplicationContextMessage(
  context: CompanionContextPayload | null,
  difficulty: LearningDifficulty
): string {
  const lines: string[] = [
    '[APPLICATION CONTEXT — NO PERSONAL DATA INCLUDED]',
    `Learner Selected Difficulty Level: ${difficulty}`,
  ];

  if (!context) {
    lines.push('Current Page: General ABYSS Observatory');
    return lines.join('\n');
  }

  if (context.currentPage) {
    lines.push(`Current Page: ${context.currentPage}`);
  }
  lines.push(`Active Module: ${context.sourceModule}`);
  lines.push(`Active Focus: ${context.title}`);

  if (context.summary) {
    lines.push(`Activity Summary: ${context.summary}`);
  }

  if (context.selectedObject) {
    const so = context.selectedObject;
    lines.push(
      `Selected Celestial Object: ${so.name}${so.category ? ` (${so.category})` : ''}${so.classification ? ` — ${so.classification}` : ''}`
    );
  }

  if (context.currentJourney) {
    const cj = context.currentJourney;
    const stageStr =
      cj.stageNumber && cj.totalStages
        ? ` — Stage ${cj.stageNumber} of ${cj.totalStages}${cj.stageTitle ? `: ${cj.stageTitle}` : ''}`
        : cj.stageTitle
          ? ` — ${cj.stageTitle}`
          : '';
    lines.push(`Current Guided Journey: ${cj.title}${stageStr}`);
  }

  if (context.currentLesson) {
    const cl = context.currentLesson;
    lines.push(
      `Current Lesson: ${cl.title}${cl.category ? ` (${cl.category})` : ''}${cl.difficulty ? ` · ${cl.difficulty}` : ''}`
    );
  }

  if (context.simulationSnapshot) {
    const sim = context.simulationSnapshot;
    lines.push(`Current Physics Simulation: ${sim.labName}`);
    lines.push(`Simulation Parameters (Deterministic Engine): ${JSON.stringify(sim.parameters)}`);
    lines.push(`Calculated Results (Ground Truth — Do Not Recalculate): ${JSON.stringify(sim.computedResults)}`);
    if (sim.assumptions.length > 0) {
      lines.push(`Model Simplifications & Assumptions:\n- ${sim.assumptions.join('\n- ')}`);
    }
  }

  if (context.scientificFacts.length > 0) {
    lines.push(`Verified Reference Facts:\n- ${context.scientificFacts.join('\n- ')}`);
  }

  return lines.join('\n');
}

export function buildOpenRouterRequestBody(
  request: ValidatedChatRequest
): OpenRouterRequestBody {
  const messages: OpenRouterChatMessage[] = [
    { role: 'system', content: ABYSS_AI_SYSTEM_PROMPT },
    {
      role: 'system',
      content: buildApplicationContextMessage(request.context, request.difficulty),
    },
    ...request.history.map((item) => ({
      role: item.role,
      content: item.content,
    })),
    { role: 'user', content: request.message },
  ];

  return {
    models: [...OPENROUTER_MODELS],
    messages,
    stream: false,
  };
}

export function isApiKeyConfigured(rawKey: string | undefined): boolean {
  if (!rawKey) return false;
  const trimmed = rawKey.trim();
  if (!trimmed) return false;
  if (
    trimmed === 'your_key_here' ||
    trimmed === 'MY_OPENROUTER_API_KEY' ||
    trimmed.startsWith('REPLACE_')
  ) {
    return false;
  }
  return true;
}

export function mapOpenRouterHttpError(status: number): AbyssAiErrorResult {
  if (status === 400) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_REQUEST',
      error:
        'Abyss AI could not process that request because the AI provider rejected its format or parameters. Try rephrasing your question.',
      retryable: false,
    };
  }

  if (status === 401) {
    return {
      ok: false,
      status: 401,
      code: 'INVALID_API_KEY',
      error:
        'Abyss AI could not authenticate with OpenRouter. Please verify that your server-side OPENROUTER_API_KEY is valid.',
      retryable: false,
    };
  }

  if (status === 402) {
    return {
      ok: false,
      status: 402,
      code: 'ACCESS_BLOCKED',
      error:
        'Abyss AI is unavailable because the OpenRouter account has insufficient credits. Check the OpenRouter account billing status.',
      retryable: false,
    };
  }

  if (status === 403) {
    return {
      ok: false,
      status: 403,
      code: 'ACCESS_BLOCKED',
      error:
        'Access to OpenRouter was blocked or the account spending limit was reached. Check your OpenRouter account status and model access.',
      retryable: false,
    };
  }

  if (status === 404) {
    return {
      ok: false,
      status: 404,
      code: 'MODEL_UNAVAILABLE',
      error:
        'The configured free AI models are currently unavailable on OpenRouter. Please try again later.',
      retryable: true,
    };
  }

  if (status === 429) {
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      error:
        'Abyss AI is temporarily rate-limited across its configured free models. Wait a few seconds and click Retry.',
      retryable: true,
    };
  }

  if (status >= 500) {
    return {
      ok: false,
      status: 502,
      code: 'UPSTREAM_FAILURE',
      error:
        'The upstream AI provider encountered a temporary generation error. Please retry your question in a moment.',
      retryable: true,
    };
  }

  return {
    ok: false,
    status: 502,
    code: 'UPSTREAM_FAILURE',
    error:
      'Abyss AI received an unexpected response from OpenRouter. Please try again.',
    retryable: true,
  };
}

export function extractOpenRouterModel(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return undefined;
  }
  const model = (payload as { model?: unknown }).model;
  if (typeof model !== 'string') return undefined;
  const trimmed = model.trim();
  return trimmed ? trimmed.slice(0, 120) : undefined;
}

export function extractAssistantReply(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return null;
  }
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;

  const first = choices[0];
  if (!first || typeof first !== 'object' || Array.isArray(first)) return null;

  const message = (first as { message?: unknown }).message;
  if (!message || typeof message !== 'object' || Array.isArray(message)) return null;

  const content = (message as { content?: unknown }).content;
  if (typeof content === 'string') {
    const trimmed = content.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  // Handle structured text content parts if returned by OpenRouter provider
  if (Array.isArray(content)) {
    const joined = content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && typeof (part as { text?: unknown }).text === 'string') {
          return (part as { text: string }).text;
        }
        return '';
      })
      .join('')
      .trim();
    return joined.length > 0 ? joined : null;
  }

  return null;
}

function parseRetryAfterMs(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const trimmed = headerValue.trim();
  if (!trimmed) return null;
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.min(MAX_RETRY_AFTER_MS, Math.round(seconds * 1000));
  }
  const retryAt = Date.parse(trimmed);
  if (Number.isFinite(retryAt)) {
    const deltaMs = retryAt - Date.now();
    if (deltaMs > 0) return Math.min(MAX_RETRY_AFTER_MS, Math.round(deltaMs));
  }
  return null;
}

async function discardResponseBody(response: Response): Promise<void> {
  try {
    await response.body?.cancel();
  } catch {
    // Ignore cancellation errors from proxies or mocked responses.
  }
}

export async function callOpenRouterChat(
  request: ValidatedChatRequest,
  apiKey: string,
  options?: {
    fetchImpl?: typeof fetch;
    sleepImpl?: (ms: number) => Promise<void>;
    maxRetries?: number;
    initialBackoffMs?: number;
    timeoutMs?: number;
  }
): Promise<AbyssAiResult> {
  const fetchFn = options?.fetchImpl ?? fetch;
  const sleepFn =
    options?.sleepImpl ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  const maxRetries = Math.min(
    MAX_RATE_LIMIT_RETRIES,
    Math.max(0, options?.maxRetries ?? MAX_RATE_LIMIT_RETRIES)
  );
  const initialBackoff = options?.initialBackoffMs ?? INITIAL_BACKOFF_MS;
  const timeoutMs =
    typeof options?.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : UPSTREAM_TIMEOUT_MS;

  const body = buildOpenRouterRequestBody(request);

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetchFn(OPENROUTER_API_ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      clearTimeout(timeoutId);
      return {
        ok: false,
        status: 502,
        code: 'NETWORK_ERROR',
        error:
          'Unable to reach OpenRouter due to a network or timeout error. Check your connection and click Retry.',
        retryable: true,
      };
    }

    if (response.status === 429 && attempt < maxRetries) {
      clearTimeout(timeoutId);
      const retryAfter = parseRetryAfterMs(response.headers?.get?.('retry-after') ?? null);
      const backoffMs = retryAfter ?? initialBackoff * Math.pow(2, attempt);
      await discardResponseBody(response);
      await sleepFn(Math.min(MAX_RETRY_AFTER_MS, backoffMs));
      continue;
    }

    if (!response.ok) {
      clearTimeout(timeoutId);
      await discardResponseBody(response);
      return mapOpenRouterHttpError(response.status);
    }

    let parsed: unknown;
    try {
      parsed = await response.json();
    } catch {
      const timedOut = controller.signal.aborted;
      return {
        ok: false,
        status: 502,
        code: timedOut ? 'NETWORK_ERROR' : 'MALFORMED_RESPONSE',
        error: timedOut
          ? 'OpenRouter timed out before completing the response. Please click Retry.'
          : 'Abyss AI received a malformed response from the model provider. Please click Retry.',
        retryable: true,
      };
    } finally {
      clearTimeout(timeoutId);
    }

    const reply = extractAssistantReply(parsed);
    if (!reply) {
      return {
        ok: false,
        status: 502,
        code: 'MALFORMED_RESPONSE',
        error:
          'Abyss AI received an empty response from the model. Try rephrasing or clicking Retry.',
        retryable: true,
      };
    }

    return {
      ok: true,
      reply,
      model: extractOpenRouterModel(parsed),
      provider: 'openrouter',
      isDemo: false,
    };
  }

  return mapOpenRouterHttpError(429);
}

/**
 * Explicit local demonstration responder used ONLY when OPENROUTER_API_KEY is
 * unconfigured and the learner opts into Local Demonstration Mode.
 * Never claims to be the live OpenRouter model.
 */
export function generateExplicitDemoReply(
  request: ValidatedChatRequest
): AbyssAiSuccessResult {
  const { message, context, difficulty } = request;
  const q = message.toLowerCase();
  const levelIntro =
    difficulty === 'Beginner'
      ? 'At a beginner level, let’s start with the core physical picture in plain language:'
      : difficulty === 'Advanced'
        ? 'At an advanced level, let’s connect the visual intuition directly to the governing physics:'
        : 'Let’s break this down step by step, connecting observation with the underlying physics:';

  // 1. Physics Lab simulation context
  if (context?.simulationSnapshot) {
    const sim = context.simulationSnapshot;
    const paramList = Object.entries(sim.parameters)
      .slice(0, 4)
      .map(([k, v]) => `**${k}**: \`${v}\``)
      .join(', ');
    const resultList = Object.entries(sim.computedResults)
      .slice(0, 4)
      .map(([k, v]) => `**${k}**: \`${v}\``)
      .join(', ');
    const assumptionNote =
      sim.assumptions[0] ??
      'This interactive lab uses a simplified physical approximation to highlight the core relationship clearly.';

    const body = q.includes('test')
      ? `**Quick Concept Check (${sim.labName}):**\n\nUsing your current simulation state (${paramList}), the engine reports ${resultList}. If you double the primary mass parameter while holding the other controls fixed, which of those calculated readouts do you predict will increase—and why?`
      : `${levelIntro}\n\nYou are currently experimenting with **${sim.labName}**. With your active inputs (${paramList}), the deterministic simulation engine calculates ${resultList}.\n\nThink of the controls as probing how gravity or radiation geometry responds when you vary one physical parameter at a time. *Model note:* ${assumptionNote}\n\n**Next thing to try:** Adjust one slider by a small step and watch which calculated value changes fastest—what pattern do you notice?`;

    return {
      ok: true,
      reply: body,
      model: 'local-demo',
      provider: 'local-demo',
      isDemo: true,
    };
  }

  // 2. Guided Journey stage context
  if (context?.currentJourney) {
    const cj = context.currentJourney;
    const stageLabel = cj.stageTitle
      ? `Stage ${cj.stageNumber ?? ''}: ${cj.stageTitle}`.trim()
      : cj.title;
    const keyFact = context.scientificFacts[0] ?? context.summary;

    const body = q.includes('test')
      ? `**Quick Understanding Check (${stageLabel}):**\n\nIn *${cj.title}*, consider what we just saw: ${keyFact}\n\nIn your own words, what is the biggest difference between what a distant telescope sees and what a local observer near the object experiences?`
      : `${levelIntro}\n\nYou are exploring **${stageLabel}** inside *${cj.title}*. ${context.summary}\n\n**Key scientific idea:** ${keyFact}\n\n*Representation reminder:* Guided stage scenes simplify extreme relativistic geometry so the physical cause-and-effect stays readable.\n\n**Curious follow-up:** Would you like to test this exact phenomenon quantitatively in the Physics Lab or explore a real astronomical example like Sagittarius A* or M87*?`;

    return {
      ok: true,
      reply: body,
      model: 'local-demo',
      provider: 'local-demo',
      isDemo: true,
    };
  }

  // 3. Celestial Object context (Explorer)
  if (context?.selectedObject) {
    const so = context.selectedObject;
    const facts = context.scientificFacts.slice(0, 3).map((f) => `- ${f}`).join('\n');

    const body = q.includes('test')
      ? `**Quick Check on ${so.name}:**\n\nBased on ${so.name}’s classification (${so.classification ?? so.category ?? 'celestial target'}), what observational clue tells astronomers most about its mass and physical environment?`
      : `${levelIntro}\n\nYou are inspecting **${so.name}**${so.classification ? ` (${so.classification})` : ''}. ${context.summary}\n\n${facts ? `**Verified observatory telemetry:**\n${facts}\n\n` : ''}*Visual note:* The 3D viewport is an educational model grounded in published measurements rather than a live raw telescope feed.\n\n**Follow-up question:** What aspect of ${so.name} are you most curious about—its formation, its gravitational influence, or how observatories measure it?`;

    return {
      ok: true,
      reply: body,
      model: 'local-demo',
      provider: 'local-demo',
      isDemo: true,
    };
  }

  // 4. Lesson context (Learning Hub)
  if (context?.currentLesson) {
    const cl = context.currentLesson;
    const facts = context.scientificFacts.slice(0, 2).map((f) => `- ${f}`).join('\n');

    const body = q.includes('test')
      ? `**Quick Lesson Check (${cl.title}):**\n\nCan you explain one core principle from *${cl.title}* using an everyday analogy—and name one assumption where the simplified classroom model stops being exact?`
      : `${levelIntro}\n\nIn **${cl.title}** (${cl.category ?? 'Astronomy'}), the core goal is connecting physical laws to real sky observations. ${context.summary}\n\n${facts ? `**Key anchors from this lesson:**\n${facts}\n\n` : ''}**Follow-up question:** Would you like to walk through a real-world astronomical observation of this concept, or try a quick self-check question?`;

    return {
      ok: true,
      reply: body,
      model: 'local-demo',
      provider: 'local-demo',
      isDemo: true,
    };
  }

  // 5. General astronomy question fallback (explicitly labelled demo)
  if (q.includes('light') && (q.includes('bend') || q.includes('black hole') || q.includes('lensing'))) {
    return {
      ok: true,
      reply: `${levelIntro}\n\nLight always travels along the straightest possible path through spacetime (a *null geodesic*). Near a massive object like a black hole or galaxy cluster, mass and energy curve spacetime itself—much like a heavy marble curves a stretched elastic sheet, though in full four-dimensional spacetime rather than a 2D fabric.\n\nBecause the geometry itself is curved, passing light rays deflect toward the mass. When a distant galaxy aligns closely behind a foreground galaxy cluster, astronomers observe stretched arcs or a glowing **Einstein ring**—confirmed routinely by Hubble and JWST.\n\n**Want to see it live?** Open the **Gravitational Lensing** module in the Physics Lab and sweep the source alignment toward zero!`,
      model: 'local-demo',
      provider: 'local-demo',
      isDemo: true,
    };
  }

  if (q.includes('real-world') || q.includes('example')) {
    return {
      ok: true,
      reply: `${levelIntro}\n\nA striking real-world example is **Sagittarius A***, the supermassive black hole at the center of our Milky Way (~26,670 light-years away). Astronomers tracked individual stars like **S2** orbiting an invisible ~4.3-million-solar-mass center for decades—and in 2022, the Event Horizon Telescope released a radio interferometry image of its glowing lensed accretion ring.\n\n**Follow-up question:** Would you like to inspect Sagittarius A* in the 3D Cosmic Explorer or test how orbital velocity changes near a massive body in the Physics Lab?`,
      model: 'local-demo',
      provider: 'local-demo',
      isDemo: true,
    };
  }

  return {
    ok: true,
    reply: `${levelIntro}\n\nYou are currently in **${context?.title ?? 'ABYSS Observatory'}** (${difficulty} level). ${context?.summary ?? 'You can explore 3D celestial bodies, run deterministic physics simulations, follow guided journeys, and study curated astronomy lessons.'}\n\nTo get deeper, live conversational responses tailored to any open-ended astronomy question, configure \`OPENROUTER_API_KEY\` on the server for **${OPENROUTER_PRIMARY_MODEL}** (with automatic free-model fallback) via OpenRouter.\n\n**What would you like to explore next?** Try asking about a specific celestial object, a Physics Lab simulation, or click *"Test my understanding."*`,
    model: 'local-demo',
    provider: 'local-demo',
    isDemo: true,
  };
}
