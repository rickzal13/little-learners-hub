import { describe, expect, it } from 'vitest';
import {
  shouldFallbackGeminiError,
  stripMarkdownFences,
} from './gemini';

describe('gemini helpers', () => {
  it('strips json markdown code fences cleanly', () => {
    expect(stripMarkdownFences('```json\n{"ok":true}\n```')).toBe('{"ok":true}');
    expect(stripMarkdownFences('  {"ok":true}  ')).toBe('{"ok":true}');
  });

  it('falls back on rate limit, unavailable model, timeout, and 5xx errors', () => {
    expect(shouldFallbackGeminiError({ status: 429, message: 'quota' }).fallback).toBe(true);
    expect(shouldFallbackGeminiError({ status: 404, message: 'not found' }).fallback).toBe(true);
    expect(shouldFallbackGeminiError({ status: 503, message: 'unavailable' }).fallback).toBe(true);
    const abortErr = new Error('timed out');
    abortErr.name = 'AbortError';
    expect(shouldFallbackGeminiError(abortErr).fallback).toBe(true);
  });

  it('does not fall back on invalid API key', () => {
    const decision = shouldFallbackGeminiError({
      status: 401,
      message: 'API key not valid',
    });
    expect(decision.fallback).toBe(false);
    expect(decision.reason).toBe('invalid_api_key');
  });
});
