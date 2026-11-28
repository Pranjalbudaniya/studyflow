import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  applyM3Theme,
  DEFAULT_SEED_COLOR,
  generateM3Colors,
  type M3ColorTokens,
} from './m3';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  seedColor: string;
  themeMode: ThemeMode;
  resolvedMode: 'light' | 'dark';
  colors: M3ColorTokens;
  setSeedColor: (hex: string) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemMode(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface ThemeProviderProps {
  seedColor?: string;
  themeMode?: ThemeMode;
  onSeedColorChange?: (hex: string) => void;
  onThemeModeChange?: (mode: ThemeMode) => void;
  children: React.ReactNode;
}

export function ThemeProvider({
  seedColor: controlledSeed,
  themeMode: controlledMode,
  onSeedColorChange,
  onThemeModeChange,
  children,
}: ThemeProviderProps) {
  const [localSeed, setLocalSeed] = useState(DEFAULT_SEED_COLOR);
  const [localMode, setLocalMode] = useState<ThemeMode>('system');
  const [systemMode, setSystemMode] = useState<'light' | 'dark'>(getSystemMode);

  const seedColor = controlledSeed ?? localSeed;
  const themeMode = controlledMode ?? localMode;
  const resolvedMode: 'light' | 'dark' =
    themeMode === 'system' ? systemMode : themeMode;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setSystemMode(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const colors = useMemo(
    () => generateM3Colors(seedColor, resolvedMode),
    [seedColor, resolvedMode],
  );

  useEffect(() => {
    applyM3Theme(seedColor, resolvedMode);
  }, [seedColor, resolvedMode]);

  const setSeedColor = (hex: string) => {
    if (onSeedColorChange) onSeedColorChange(hex);
    else setLocalSeed(hex);
  };

  const setThemeMode = (mode: ThemeMode) => {
    if (onThemeModeChange) onThemeModeChange(mode);
    else setLocalMode(mode);
  };

  const toggleTheme = () => {
    setThemeMode(resolvedMode === 'dark' ? 'light' : 'dark');
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      seedColor,
      themeMode,
      resolvedMode,
      colors,
      setSeedColor,
      setThemeMode,
      toggleTheme,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seedColor, themeMode, resolvedMode, colors],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
