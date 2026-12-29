export const DEFAULT_DEEPSEEK_MODEL = 'deepseek-chat';
export const DEFAULT_DEEPSEEK_BASE_URL = 'https://api.deepseek.com';

export class DeepSeekApiError extends Error {
  status: number;
  code: string;
  retryable: boolean;

  constructor(
    message: string,
    status: number,
    code: string,
    retryable: boolean
  ) {
    super(message);
    this.name = 'DeepSeekApiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export interface DeepSeekCallOptions {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  systemInstruction: string;
  userInput: string;
  maxTokens?: number;
  timeoutMs?: number;
  temperature?: number;
}

interface DeepSeekResponseBody {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
    finish_reason?: string | null;
  }>;
  error?: {
    message?: string;
    code?: string;
  };
}

function classifyHttpError(
  status: number,
  serverMessage: string
): DeepSeekApiError {
  if (status === 402) {
    return new DeepSeekApiError(
      serverMessage || 'Saldo akun DeepSeek tidak mencukupi.',
      402,
      'INSUFFICIENT_BALANCE',
      true
    );
  }
  if (status === 429) {
    return new DeepSeekApiError(
      serverMessage || 'DeepSeek sedang terkena batas rate limit. Coba lagi sebentar.',
      429,
      'RATE_LIMITED',
      true
    );
  }
  if (status === 401) {
    return new DeepSeekApiError(
      serverMessage || 'DEEPSEEK_API_KEY tidak valid.',
      401,
      'INVALID_API_KEY',
      true
    );
  }
  if (status >= 500) {
    return new DeepSeekApiError(
      serverMessage || `Server DeepSeek bermasalah (${status}).`,
      status,
      `SERVER_${status}`,
      true
    );
  }
  return new DeepSeekApiError(
    serverMessage || `Permintaan DeepSeek gagal (${status}).`,
    status,
    `HTTP_${status}`,
    true
  );
}

export function isDeepSeekConfigured(): boolean {
  return Boolean(process.env.DEEPSEEK_API_KEY?.trim());
}

export function getDeepSeekModel(): string {
  return process.env.DEEPSEEK_MODEL?.trim() || DEFAULT_DEEPSEEK_MODEL;
}

export function getDeepSeekBaseUrl(): string {
  return process.env.DEEPSEEK_BASE_URL?.trim() || DEFAULT_DEEPSEEK_BASE_URL;
}

export async function callDeepSeekJson(
  options: DeepSeekCallOptions
): Promise<string> {
  const baseUrl = (options.baseUrl ?? getDeepSeekBaseUrl()).replace(/\/$/, '');
  const model = options.model ?? getDeepSeekModel();
  const endpoint = `${baseUrl}/chat/completions`;
  const timeoutMs = options.timeoutMs ?? 45_000;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const supportsTemperature = !model.includes('reasoner');

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: options.systemInstruction },
          { role: 'user', content: options.userInput },
        ],
        response_format: { type: 'json_object' },
        max_tokens: options.maxTokens ?? 4096,
        ...(supportsTemperature
          ? { temperature: options.temperature ?? 0.4 }
          : {}),
      }),
      signal: controller.signal,
    });

    let body: DeepSeekResponseBody | null = null;
    try {
      body = (await response.json()) as DeepSeekResponseBody;
    } catch {
      body = null;
    }

    if (!response.ok) {
      const serverMsg = body?.error?.message ?? '';
      throw classifyHttpError(response.status, serverMsg);
    }

    const content = body?.choices?.[0]?.message?.content?.trim() ?? '';
    if (!content) {
      throw new DeepSeekApiError(
        'DeepSeek mengembalikan respons JSON kosong.',
        502,
        'EMPTY_RESPONSE',
        true
      );
    }

    return content;
  } catch (error) {
    if (error instanceof DeepSeekApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new DeepSeekApiError(
        `Permintaan DeepSeek timeout setelah ${timeoutMs}ms.`,
        504,
        'TIMEOUT',
        true
      );
    }
    throw new DeepSeekApiError(
      error instanceof Error ? error.message : 'Gangguan jaringan ke DeepSeek.',
      502,
      'NETWORK_ERROR',
      true
    );
  } finally {
    clearTimeout(timer);
  }
}
