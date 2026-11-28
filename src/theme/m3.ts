import {
  argbFromHex,
  Blend,
  hexFromArgb,
  themeFromSourceColor,
} from '@material/material-color-utilities';

export interface M3ColorTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  background: string;
  onBackground: string;
  surface: string;
  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  shadow: string;
  scrim: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
}

export interface SeedPreset {
  name: string;
  hex: string;
}

export const DEFAULT_SEED_COLOR = '#30ABF2';

export const SEED_PRESETS: SeedPreset[] = [
  { name: 'Sky', hex: '#30ABF2' },
  { name: 'Ocean', hex: '#0061A4' },
  { name: 'Teal', hex: '#006A60' },
  { name: 'Forest', hex: '#386A20' },
  { name: 'Berry', hex: '#984061' },
  { name: 'Terracotta', hex: '#9A4523' },
  { name: 'Amber', hex: '#7D5700' },
  { name: 'Indigo', hex: '#4C56AF' },
];

export function isValidHexColor(value: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(value);
}

export function normalizeSeedColor(seedHex: string): string {
  return isValidHexColor(seedHex) ? seedHex.toUpperCase() : DEFAULT_SEED_COLOR;
}

export function generateM3Colors(
  seedHex: string,
  mode: 'light' | 'dark',
): M3ColorTokens {
  const safeHex = normalizeSeedColor(seedHex);
  const theme = themeFromSourceColor(argbFromHex(safeHex));
  const scheme = mode === 'dark' ? theme.schemes.dark : theme.schemes.light;
  const nv = theme.palettes.neutralVariant;
  const n1 = theme.palettes.neutral;
  const isDark = mode === 'dark';

  // M3 Expressive surfaces subtly inherit the seed hue via neutralVariant tones
  return {
    primary: hexFromArgb(scheme.primary),
    onPrimary: hexFromArgb(scheme.onPrimary),
    primaryContainer: hexFromArgb(scheme.primaryContainer),
    onPrimaryContainer: hexFromArgb(scheme.onPrimaryContainer),
    secondary: hexFromArgb(scheme.secondary),
    onSecondary: hexFromArgb(scheme.onSecondary),
    secondaryContainer: hexFromArgb(scheme.secondaryContainer),
    onSecondaryContainer: hexFromArgb(scheme.onSecondaryContainer),
    tertiary: hexFromArgb(scheme.tertiary),
    onTertiary: hexFromArgb(scheme.onTertiary),
    tertiaryContainer: hexFromArgb(scheme.tertiaryContainer),
    onTertiaryContainer: hexFromArgb(scheme.onTertiaryContainer),
    error: hexFromArgb(scheme.error),
    onError: hexFromArgb(scheme.onError),
    errorContainer: hexFromArgb(scheme.errorContainer),
    onErrorContainer: hexFromArgb(scheme.onErrorContainer),
    background: hexFromArgb(n1.tone(isDark ? 6 : 98)),
    onBackground: hexFromArgb(scheme.onBackground),
    surface: hexFromArgb(nv.tone(isDark ? 7 : 98)),
    surfaceDim: hexFromArgb(nv.tone(isDark ? 6 : 87)),
    surfaceBright: hexFromArgb(nv.tone(isDark ? 24 : 98)),
    surfaceContainerLowest: hexFromArgb(n1.tone(isDark ? 4 : 100)),
    surfaceContainerLow: hexFromArgb(nv.tone(isDark ? 11 : 96)),
    surfaceContainer: hexFromArgb(nv.tone(isDark ? 14 : 94)),
    surfaceContainerHigh: hexFromArgb(nv.tone(isDark ? 18 : 91)),
    surfaceContainerHighest: hexFromArgb(nv.tone(isDark ? 23 : 88)),
    onSurface: hexFromArgb(scheme.onSurface),
    surfaceVariant: hexFromArgb(scheme.surfaceVariant),
    onSurfaceVariant: hexFromArgb(scheme.onSurfaceVariant),
    outline: hexFromArgb(scheme.outline),
    outlineVariant: hexFromArgb(scheme.outlineVariant),
    shadow: hexFromArgb(scheme.shadow),
    scrim: hexFromArgb(scheme.scrim),
    inverseSurface: hexFromArgb(scheme.inverseSurface),
    inverseOnSurface: hexFromArgb(scheme.inverseOnSurface),
    inversePrimary: hexFromArgb(scheme.inversePrimary),
  };
}

const TOKEN_VAR_MAP: Array<[keyof M3ColorTokens, string]> = [
  ['primary', '--md-sys-color-primary'],
  ['onPrimary', '--md-sys-color-on-primary'],
  ['primaryContainer', '--md-sys-color-primary-container'],
  ['onPrimaryContainer', '--md-sys-color-on-primary-container'],
  ['secondary', '--md-sys-color-secondary'],
  ['onSecondary', '--md-sys-color-on-secondary'],
  ['secondaryContainer', '--md-sys-color-secondary-container'],
  ['onSecondaryContainer', '--md-sys-color-on-secondary-container'],
  ['tertiary', '--md-sys-color-tertiary'],
  ['onTertiary', '--md-sys-color-on-tertiary'],
  ['tertiaryContainer', '--md-sys-color-tertiary-container'],
  ['onTertiaryContainer', '--md-sys-color-on-tertiary-container'],
  ['error', '--md-sys-color-error'],
  ['onError', '--md-sys-color-on-error'],
  ['errorContainer', '--md-sys-color-error-container'],
  ['onErrorContainer', '--md-sys-color-on-error-container'],
  ['background', '--md-sys-color-background'],
  ['onBackground', '--md-sys-color-on-background'],
  ['surface', '--md-sys-color-surface'],
  ['surfaceDim', '--md-sys-color-surface-dim'],
  ['surfaceBright', '--md-sys-color-surface-bright'],
  ['surfaceContainerLowest', '--md-sys-color-surface-container-lowest'],
  ['surfaceContainerLow', '--md-sys-color-surface-container-low'],
  ['surfaceContainer', '--md-sys-color-surface-container'],
  ['surfaceContainerHigh', '--md-sys-color-surface-container-high'],
  ['surfaceContainerHighest', '--md-sys-color-surface-container-highest'],
  ['onSurface', '--md-sys-color-on-surface'],
  ['surfaceVariant', '--md-sys-color-surface-variant'],
  ['onSurfaceVariant', '--md-sys-color-on-surface-variant'],
  ['outline', '--md-sys-color-outline'],
  ['outlineVariant', '--md-sys-color-outline-variant'],
  ['shadow', '--md-sys-color-shadow'],
  ['scrim', '--md-sys-color-scrim'],
  ['inverseSurface', '--md-sys-color-inverse-surface'],
  ['inverseOnSurface', '--md-sys-color-inverse-on-surface'],
  ['inversePrimary', '--md-sys-color-inverse-primary'],
];

export function applyM3Theme(
  seedHex: string,
  mode: 'light' | 'dark',
): M3ColorTokens {
  const tokens = generateM3Colors(seedHex, mode);
  const root = document.documentElement;
  root.setAttribute('data-theme', mode);

  for (const [key, cssVar] of TOKEN_VAR_MAP) {
    root.style.setProperty(cssVar, tokens[key]);
  }

  const safeHex = normalizeSeedColor(seedHex);
  const primaryPalette = themeFromSourceColor(argbFromHex(safeHex)).palettes.primary;
  if (mode === 'light') {
    root.style.setProperty('--sf-heat-0', tokens.surfaceContainerHigh);
    root.style.setProperty('--sf-heat-1', hexFromArgb(primaryPalette.tone(90)));
    root.style.setProperty('--sf-heat-2', hexFromArgb(primaryPalette.tone(75)));
    root.style.setProperty('--sf-heat-3', hexFromArgb(primaryPalette.tone(55)));
    root.style.setProperty('--sf-heat-4', hexFromArgb(primaryPalette.tone(40)));
  } else {
    root.style.setProperty('--sf-heat-0', tokens.surfaceContainerHigh);
    root.style.setProperty('--sf-heat-1', hexFromArgb(primaryPalette.tone(25)));
    root.style.setProperty('--sf-heat-2', hexFromArgb(primaryPalette.tone(40)));
    root.style.setProperty('--sf-heat-3', hexFromArgb(primaryPalette.tone(60)));
    root.style.setProperty('--sf-heat-4', hexFromArgb(primaryPalette.tone(80)));
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', tokens.surface);
  }

  return tokens;
}

export function harmonizeSubjectColor(
  subjectHex: string,
  primaryHex: string,
): string {
  const safeSubject = isValidHexColor(subjectHex) ? subjectHex : '#4F46E5';
  const safePrimary = isValidHexColor(primaryHex) ? primaryHex : DEFAULT_SEED_COLOR;
  const harmonized = Blend.harmonize(argbFromHex(safeSubject), argbFromHex(safePrimary));
  return hexFromArgb(harmonized);
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const clean = isValidHexColor(hex) ? hex.slice(1) : '30ABF2';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : Math.round((d / max) * 100);
  const v = Math.round(max * 100);
  return { h, s, v };
}

export function hsvToHex(h: number, s: number, v: number): string {
  const sN = Math.max(0, Math.min(100, s)) / 100;
  const vN = Math.max(0, Math.min(100, v)) / 100;
  const c = vN * sN;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vN - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}
