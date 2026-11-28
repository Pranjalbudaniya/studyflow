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

export const DEFAULT_SEED_COLOR = '#6750A4';

export const SEED_PRESETS: SeedPreset[] = [
  { name: 'Violet', hex: '#6750A4' },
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
  const neutral = theme.palettes.neutral;

  const isDark = mode === 'dark';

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
    background: hexFromArgb(neutral.tone(isDark ? 6 : 98)),
    onBackground: hexFromArgb(scheme.onBackground),
    surface: hexFromArgb(neutral.tone(isDark ? 6 : 98)),
    surfaceDim: hexFromArgb(neutral.tone(isDark ? 6 : 87)),
    surfaceBright: hexFromArgb(neutral.tone(isDark ? 24 : 98)),
    surfaceContainerLowest: hexFromArgb(neutral.tone(isDark ? 4 : 100)),
    surfaceContainerLow: hexFromArgb(neutral.tone(isDark ? 10 : 96)),
    surfaceContainer: hexFromArgb(neutral.tone(isDark ? 12 : 94)),
    surfaceContainerHigh: hexFromArgb(neutral.tone(isDark ? 17 : 92)),
    surfaceContainerHighest: hexFromArgb(neutral.tone(isDark ? 22 : 90)),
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

  // Generate tonal heatmap steps from primary & surface-container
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
  const harmonized = Blend.harmonize(
    argbFromHex(safeSubject),
    argbFromHex(safePrimary),
  );
  return hexFromArgb(harmonized);
}

/**
 * Computes relative luminance contrast ratio between two #RRGGBB hex colors (WCAG 2.1).
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const lum = (hex: string): number => {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const lin = (c: number) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const l1 = lum(hexA);
  const l2 = lum(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
