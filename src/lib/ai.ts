import { z } from 'zod';
import { useAIStore } from '../store/aiStore';
import type { AISettings } from '../types';

export class AIRequestError extends Error {
  readonly retryable: boolean;

  constructor(message: string, retryable = true) {
    super(message);
    this.name = 'AIRequestError';
    this.retryable = retryable;
  }
}

interface GenerateOptions<T> {
  system: string;
  prompt: string;
  schema?: z.ZodType<T>;
  signal?: AbortSignal;
  overrideSettings?: AISettings;
}

const TIMEOUT_MS = 30_000;

function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  if (fenced) return fenced[1].trim();
  const firstBrace = trimmed.indexOf('{');
  const firstBracket = trimmed.indexOf('[');
  const start =
    firstBrace >= 0 && firstBracket >= 0
      ? Math.min(firstBrace, firstBracket)
      : Math.max(firstBrace, firstBracket);
  const lastBrace = trimmed.lastIndexOf('}');
  const lastBracket = trimmed.lastIndexOf(']');
  const end = Math.max(lastBrace, lastBracket);
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  return trimmed;
}

function mapHttpStatusToMessage(status: number): AIRequestError {
  if (status === 401 || status === 403) {
    return new AIRequestError(
      `Authentication failed (${status}). Verify your API key and provider in Settings.`,
      false,
    );
  }
  if (status === 404) {
    return new AIRequestError(
      'Model or endpoint not found (404). Check your model name or base URL in Settings.',
      false,
    );
  }
  if (status === 429) {
    return new AIRequestError(
      'Rate limit or quota reached (429). Please wait a moment and try again.',
      true,
    );
  }
  if (status >= 500) {
    return new AIRequestError(
      `Provider service is temporarily unavailable (${status}). Please retry.`,
      true,
    );
  }
  return new AIRequestError(`Provider rejected the request (HTTP ${status}).`, true);
}

async function callProviderRaw(
  settings: AISettings,
  system: string,
  prompt: string,
  jsonMode: boolean,
  signal: AbortSignal,
): Promise<string> {
  const key = settings.apiKey.trim();
  const model = settings.model.trim();
  if (!key) {
    throw new AIRequestError('No API key configured. Add one in Settings.', false);
  }
  if (!model) {
    throw new AIRequestError('No model name configured in Settings.', false);
  }

  let response: Response;
  try {
    if (settings.provider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      response = await fetch(url, {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
          },
        }),
      });
      if (!response.ok) throw mapHttpStatusToMessage(response.status);
      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      if (!text.trim()) throw new AIRequestError('Provider returned an empty response.');
      return text;
    }

    if (settings.provider === 'anthropic') {
      response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          system,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!response.ok) throw mapHttpStatusToMessage(response.status);
      const data = (await response.json()) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      const text = data.content?.find((c) => c.type === 'text')?.text ?? '';
      if (!text.trim()) throw new AIRequestError('Provider returned an empty response.');
      return text;
    }

    // OpenAI / OpenRouter / Custom OpenAI-compatible
    let baseUrl = 'https://api.openai.com/v1';
    if (settings.provider === 'openrouter') {
      baseUrl = 'https://openrouter.ai/api/v1';
    } else if (settings.provider === 'custom') {
      const cleanBase = (settings.baseUrl ?? '').trim().replace(/\/+$/, '');
      if (!cleanBase || !/^https?:\/\//i.test(cleanBase)) {
        throw new AIRequestError(
          'Enter a valid http(s) base URL for your custom provider.',
          false,
        );
      }
      baseUrl = cleanBase;
    }

    response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
      }),
    });
    if (!response.ok) throw mapHttpStatusToMessage(response.status);
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content ?? '';
    if (!text.trim()) throw new AIRequestError('Provider returned an empty response.');
    return text;
  } catch (err) {
    if (err instanceof AIRequestError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new AIRequestError('You are offline. Reconnect to use AI features.', true);
    }
    throw new AIRequestError(
      'Could not reach the AI provider (network or CORS restriction). Verify your connection and provider settings.',
      true,
    );
  }
}

export async function generate<T = string>({
  system,
  prompt,
  schema,
  signal,
  overrideSettings,
}: GenerateOptions<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    throw new AIRequestError('You are offline. Reconnect to use AI features.', true);
  }

  const settings = overrideSettings ?? useAIStore.getState().settings;
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      throw new AIRequestError('Request cancelled.', false);
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);

  try {
    const effectiveSystem = schema
      ? `${system}\nRespond with valid JSON only. Do not include markdown fences or commentary.`
      : system;

    const maxAttempts = schema ? 2 : 1;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const attemptPrompt =
        attempt === 1
          ? prompt
          : `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON matching the schema. Return ONLY strict valid JSON.`;

      const raw = await callProviderRaw(
        settings,
        effectiveSystem,
        attemptPrompt,
        Boolean(schema),
        controller.signal,
      );

      if (!schema) {
        return raw.trim() as T;
      }

      try {
        const cleaned = stripCodeFences(raw);
        const parsedJson: unknown = JSON.parse(cleaned);
        const validated = schema.safeParse(parsedJson);
        if (validated.success) {
          return validated.data;
        }
      } catch {
        // Retry once on malformed JSON
      }
      if (attempt === maxAttempts) {
        throw new AIRequestError(
          'AI returned an unexpected format. Click Retry to try again.',
          true,
        );
      }
    }

    throw new AIRequestError('AI returned an unexpected format.', true);
  } catch (err) {
    if (err instanceof AIRequestError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new AIRequestError(
        timedOut
          ? 'Request timed out after 30 seconds. Please retry.'
          : 'Request cancelled.',
        timedOut,
      );
    }
    throw new AIRequestError('AI request failed. Please try again.', true);
  } finally {
    window.clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function testAIConnection(
  settings: AISettings,
  signal?: AbortSignal,
): Promise<string> {
  return generate<string>({
    system: 'Reply concisely.',
    prompt: 'Reply with OK.',
    signal,
    overrideSettings: settings,
  });
}
