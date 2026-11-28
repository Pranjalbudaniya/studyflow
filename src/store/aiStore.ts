import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { readSafeAIStorage, writeSafeAIStorage } from '../lib/storage';
import type { AIProvider, AISettings } from '../types';

export const DEFAULT_AI_MODELS: Record<AIProvider, string> = {
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-haiku-latest',
  openrouter: 'google/gemini-2.5-flash',
  custom: 'gpt-4o-mini',
};

export const PROVIDER_LABELS: Record<AIProvider, string> = {
  gemini: 'Google Gemini',
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  openrouter: 'OpenRouter',
  custom: 'Custom (OpenAI-compatible)',
};

export interface CoachCache {
  dateKey: string;
  headline: string;
  bullets: string[];
  nextStep: string;
}

interface AIStoreState {
  settings: AISettings;
  coachCache: CoachCache | null;
  setAISettings: (patch: Partial<AISettings>) => void;
  removeApiKey: () => void;
  setCoachCache: (cache: CoachCache | null) => void;
}

const aiStorageAdapter = {
  getItem: () => readSafeAIStorage(),
  setItem: (_name: string, value: string) => writeSafeAIStorage(value),
  removeItem: () => writeSafeAIStorage(null),
};

export function maskApiKey(key: string): string {
  const clean = key.trim();
  if (!clean) return '';
  if (clean.length <= 4) return '••••';
  return `••••${clean.slice(-4)}`;
}

export const useAIStore = create<AIStoreState>()(
  persist(
    (set) => ({
      settings: {
        provider: 'gemini',
        model: DEFAULT_AI_MODELS.gemini,
        baseUrl: '',
        apiKey: '',
      },
      coachCache: null,

      setAISettings: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ...patch },
        })),

      removeApiKey: () =>
        set((state) => ({
          settings: { ...state.settings, apiKey: '' },
          coachCache: null,
        })),

      setCoachCache: (coachCache) => set({ coachCache }),
    }),
    {
      name: 'studyflow-ai',
      storage: createJSONStorage(() => aiStorageAdapter),
    },
  ),
);
