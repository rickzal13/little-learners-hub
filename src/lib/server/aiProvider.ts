import { z } from 'zod';
import {
  callDeepSeekJson,
  DeepSeekApiError,
  getDeepSeekBaseUrl,
  getDeepSeekModel,
  isDeepSeekConfigured,
} from './deepseek';
import {
  GeminiApiError,
  getModelChain,
  isGeminiConfigured,
  runStructuredGemini,
  stripMarkdownFences,
  type GeminiRunResult,
  type StructuredGeminiOptions,
} from './gemini';

export type AiProviderName = 'deepseek' | 'gemini';
export type AiProviderPreference = 'auto' | AiProviderName;

export interface AiProviderStatus {
  deepseekConfigured: boolean;
  geminiConfigured: boolean;
  anyConfigured: boolean;
  primaryProvider: AiProviderName;
  deepseekModel: string;
}

export interface StructuredAiOptions<T> extends StructuredGeminiOptions<T> {
  provider?: AiProviderPreference;
  maxTokens?: number;
}

export interface StructuredAiResult<T> extends GeminiRunResult<T> {
  providerUsed: AiProviderName;
}

export function getPrimaryAiProvider(): AiProviderName {
  const configured = process.env.AI_PRIMARY_PROVIDER?.trim().toLowerCase();
  if (configured === 'gemini') return 'gemini';
  if (configured === 'deepseek') return 'deepseek';
  return isDeepSeekConfigured() ? 'deepseek' : 'gemini';
}

export function getAiProviderStatus(): AiProviderStatus {
  const deepseekConfigured = isDeepSeekConfigured();
  const geminiConfigured = isGeminiConfigured();
  return {
    deepseekConfigured,
    geminiConfigured,
    anyConfigured: deepseekConfigured || geminiConfigured,
    primaryProvider: getPrimaryAiProvider(),
    deepseekModel: getDeepSeekModel(),
  };
}

function buildDeepSeekSystemPrompt(
  systemInstruction: string,
  jsonSchema: Record<string, unknown>
): string {
  return [
    systemInstruction,
    '',
    'CRITICAL OUTPUT RULE:',
    'Respond ONLY with a single valid JSON object (no markdown fences, no extra prose) matching this exact JSON Schema:',
    JSON.stringify(jsonSchema),
  ].join('\n');
}

function parseAndValidateJson<T>(rawText: string, validator: z.ZodType<T>): T {
  const cleanJson = stripMarkdownFences(rawText);
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleanJson);
  } catch {
    throw new DeepSeekApiError(
      'Model DeepSeek mengembalikan JSON yang tidak valid.',
      502,
      'INVALID_MODEL_JSON',
      true
    );
  }

  const validated = validator.safeParse(parsedJson);
  if (!validated.success) {
    throw new DeepSeekApiError(
      `Format hasil DeepSeek tidak sesuai: ${validated.error.issues[0]?.message ?? 'invalid'}`,
      502,
      'SCHEMA_MISMATCH',
      true
    );
  }

  return validated.data;
}

async function runWithDeepSeek<T>(
  options: StructuredAiOptions<T>
): Promise<StructuredAiResult<T>> {
  const apiKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (!apiKey) {
    throw new DeepSeekApiError(
      'DEEPSEEK_API_KEY belum dikonfigurasi.',
      503,
      'MISSING_API_KEY',
      true
    );
  }

  const model = getDeepSeekModel();
  const raw = await callDeepSeekJson({
    apiKey,
    baseUrl: getDeepSeekBaseUrl(),
    model,
    systemInstruction: buildDeepSeekSystemPrompt(
      options.systemInstruction,
      options.jsonSchema
    ),
    userInput: options.input,
    maxTokens: options.maxTokens ?? 4096,
    timeoutMs: options.timeoutMs ?? 45_000,
  });

  const data = parseAndValidateJson(raw, options.validator);
  return {
    data,
    providerUsed: 'deepseek',
    modelUsed: model,
    primaryModel: model,
    fellBack: false,
    attempts: [],
  };
}

async function runWithGemini<T>(
  options: StructuredAiOptions<T>
): Promise<StructuredAiResult<T>> {
  const res = await runStructuredGemini(options);
  return {
    ...res,
    providerUsed: 'gemini',
  };
}

export async function runStructuredAi<T>(
  options: StructuredAiOptions<T>
): Promise<StructuredAiResult<T>> {
  const preference = options.provider ?? 'auto';
  const status = getAiProviderStatus();

  if (preference === 'deepseek') {
    return runWithDeepSeek(options);
  }
  if (preference === 'gemini') {
    return runWithGemini(options);
  }

  if (!status.anyConfigured) {
    throw new GeminiApiError(
      'Belum ada API key AI yang dikonfigurasi (DEEPSEEK_API_KEY atau GEMINI_API_KEY).',
      503,
      'MISSING_API_KEY'
    );
  }

  const order: AiProviderName[] =
    status.primaryProvider === 'deepseek'
      ? ['deepseek', 'gemini']
      : ['gemini', 'deepseek'];

  const available = order.filter((provider) =>
    provider === 'deepseek' ? status.deepseekConfigured : status.geminiConfigured
  );

  const primaryProvider = available[0];
  const primaryModelLabel =
    primaryProvider === 'deepseek'
      ? status.deepseekModel
      : getModelChain()[0] ?? 'gemini';
  const attempts: { model: string; reason: string }[] = [];
  let lastError: unknown;

  for (let i = 0; i < available.length; i += 1) {
    const provider = available[i];
    try {
      const result =
        provider === 'deepseek'
          ? await runWithDeepSeek(options)
          : await runWithGemini(options);
      return {
        ...result,
        primaryModel: primaryModelLabel,
        fellBack: result.fellBack || provider !== primaryProvider,
        attempts: [...attempts, ...result.attempts],
      };
    } catch (error) {
      lastError = error;
      const reason =
        error instanceof DeepSeekApiError || error instanceof GeminiApiError
          ? error.code
          : 'error';
      attempts.push({
        model: provider === 'deepseek' ? status.deepseekModel : 'gemini',
        reason,
      });
    }
  }

  throw lastError;
}
