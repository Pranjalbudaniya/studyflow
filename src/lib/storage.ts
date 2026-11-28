import type { StateStorage } from 'zustand/middleware';

export const STUDYFLOW_STORAGE_KEY = 'studyflow-data';
export const STUDYFLOW_AI_KEY = 'studyflow-ai';

export type StorageHealth = 'ok' | 'unavailable' | 'quota' | 'corrupt';

interface StorageDiagnostics {
  health: StorageHealth;
  corruptRaw: string | null;
}

let diagnostics: StorageDiagnostics = {
  health: 'ok',
  corruptRaw: null,
};

const listeners = new Set<() => void>();
const memoryFallback = new Map<string, string>();
const pendingWrites = new Map<string, number>();
const pendingValues = new Map<string, string>();

function notifyListeners() {
  for (const fn of listeners) {
    fn();
  }
}

export function subscribeStorageDiagnostics(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getStorageDiagnostics(): StorageDiagnostics {
  return diagnostics;
}

export function resetCorruptStorageFlag() {
  diagnostics = { health: 'ok', corruptRaw: null };
  notifyListeners();
}

export function isLocalStorageAccessible(): boolean {
  try {
    const testKey = '__sf_storage_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function flushPendingWrites() {
  for (const [key, timerId] of pendingWrites.entries()) {
    window.clearTimeout(timerId);
    pendingWrites.delete(key);
    const val = pendingValues.get(key);
    if (val !== undefined) {
      pendingValues.delete(key);
      writeNow(key, val);
    }
  }
}

function writeNow(key: string, value: string) {
  memoryFallback.set(key, value);
  try {
    window.localStorage.setItem(key, value);
    if (diagnostics.health === 'quota' || diagnostics.health === 'unavailable') {
      diagnostics = { health: 'ok', corruptRaw: null };
      notifyListeners();
    }
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    diagnostics = {
      health: isQuota ? 'quota' : 'unavailable',
      corruptRaw: diagnostics.corruptRaw,
    };
    notifyListeners();
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flushPendingWrites);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushPendingWrites();
    }
  });
}

export function readSafeRaw(key: string): string | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return memoryFallback.get(key) ?? null;
    }
    if (key === STUDYFLOW_STORAGE_KEY && raw.trim().length > 0) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || !('state' in parsed)) {
          diagnostics = { health: 'corrupt', corruptRaw: raw };
          notifyListeners();
          return null;
        }
      } catch {
        diagnostics = { health: 'corrupt', corruptRaw: raw };
        notifyListeners();
        return null;
      }
    }
    return raw;
  } catch {
    diagnostics = { health: 'unavailable', corruptRaw: null };
    notifyListeners();
    return memoryFallback.get(key) ?? null;
  }
}

export const safeZustandStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (!isLocalStorageAccessible()) {
      diagnostics = { health: 'unavailable', corruptRaw: null };
      notifyListeners();
      return memoryFallback.get(name) ?? null;
    }
    return readSafeRaw(name);
  },
  setItem: (name: string, value: string): void => {
    // Do not overwrite user's corrupt backup before they acknowledge/reset
    if (diagnostics.health === 'corrupt') {
      memoryFallback.set(name, value);
      return;
    }
    memoryFallback.set(name, value);
    pendingValues.set(name, value);
    const existing = pendingWrites.get(name);
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }
    const tid = window.setTimeout(() => {
      pendingWrites.delete(name);
      const latest = pendingValues.get(name);
      if (latest !== undefined) {
        pendingValues.delete(name);
        writeNow(name, latest);
      }
    }, 200);
    pendingWrites.set(name, tid);
  },
  removeItem: (name: string): void => {
    memoryFallback.delete(name);
    pendingValues.delete(name);
    const existing = pendingWrites.get(name);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      pendingWrites.delete(name);
    }
    try {
      window.localStorage.removeItem(name);
    } catch {
      diagnostics = { health: 'unavailable', corruptRaw: null };
      notifyListeners();
    }
  },
};

export function readSafeAIStorage(): string | null {
  try {
    return window.localStorage.getItem(STUDYFLOW_AI_KEY);
  } catch {
    return memoryFallback.get(STUDYFLOW_AI_KEY) ?? null;
  }
}

export function writeSafeAIStorage(value: string | null): void {
  try {
    if (value === null) {
      memoryFallback.delete(STUDYFLOW_AI_KEY);
      window.localStorage.removeItem(STUDYFLOW_AI_KEY);
    } else {
      memoryFallback.set(STUDYFLOW_AI_KEY, value);
      window.localStorage.setItem(STUDYFLOW_AI_KEY, value);
    }
  } catch {
    if (value === null) memoryFallback.delete(STUDYFLOW_AI_KEY);
    else memoryFallback.set(STUDYFLOW_AI_KEY, value);
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
