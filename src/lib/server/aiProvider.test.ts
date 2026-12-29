import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { getAiProviderStatus, runStructuredAi } from './aiProvider';

const sampleSchema = z.object({
  ok: z.boolean(),
  answer: z.number(),
});

const SAMPLE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    answer: { type: 'integer' },
  },
  required: ['ok', 'answer'],
};

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.restoreAllMocks();
});

describe('aiProvider (DeepSeek + Gemini routing)', () => {
  it('defaults primaryProvider to deepseek when DEEPSEEK_API_KEY is configured', () => {
    delete process.env.AI_PRIMARY_PROVIDER;
    process.env.DEEPSEEK_API_KEY = 'sk-test-deepseek';
    delete process.env.GEMINI_API_KEY;

    const status = getAiProviderStatus();
    expect(status.deepseekConfigured).toBe(true);
    expect(status.geminiConfigured).toBe(false);
    expect(status.anyConfigured).toBe(true);
    expect(status.primaryProvider).toBe('deepseek');
  });

  it('calls DeepSeek chat/completions with json_object and validates response via Zod', async () => {
    process.env.DEEPSEEK_API_KEY = 'sk-test-deepseek';
    process.env.DEEPSEEK_MODEL = 'deepseek-chat';
    delete process.env.GEMINI_API_KEY;

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: '{"ok": true, "answer": 23}',
            },
          },
        ],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await runStructuredAi({
      provider: 'deepseek',
      input: 'Return sample JSON',
      systemInstruction: 'Be helpful',
      jsonSchema: SAMPLE_JSON_SCHEMA,
      validator: sampleSchema,
    });

    expect(result.providerUsed).toBe('deepseek');
    expect(result.modelUsed).toBe('deepseek-chat');
    expect(result.data).toEqual({ ok: true, answer: 23 });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.deepseek.com/chat/completions');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer sk-test-deepseek'
    );
    const parsedBody = JSON.parse(String(init.body));
    expect(parsedBody.response_format).toEqual({ type: 'json_object' });
  });

  it('rejects malformed DeepSeek JSON cleanly with DeepSeekApiError', async () => {
    process.env.DEEPSEEK_API_KEY = 'sk-test-deepseek';
    delete process.env.GEMINI_API_KEY;

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'not json at all' } }],
        }),
      })
    );

    await expect(
      runStructuredAi({
        provider: 'deepseek',
        input: 'Return sample JSON',
        systemInstruction: 'Be helpful',
        jsonSchema: SAMPLE_JSON_SCHEMA,
        validator: sampleSchema,
      })
    ).rejects.toThrow(/JSON yang tidak valid/);
  });
});
