/**
 * Pixel Family Meds — Color palette
 * Dark RPG theme with vibrant pixel-art accents.
 */
export const colors = {
  // ── Background layers ──
  bg: '#0a0e1a',
  bgLight: '#111827',
  surface: '#1f2937',
  card: '#283548',
  cardElevated: '#334155',

  // ── Primary green (health / success / action) ──
  primary: '#34d399',
  primaryDark: '#10b981',
  primaryLight: '#6ee7b7',
  primaryBg: '#064e3b',

  // ── Gold (XP / rewards / coins) ──
  gold: '#fbbf24',
  goldDark: '#f59e0b',
  goldLight: '#fde68a',
  goldBg: '#451a03',

  // ── Accent colors ──
  blue: '#60a5fa',
  blueDark: '#3b82f6',
  red: '#f87171',
  redDark: '#ef4444',
  purple: '#a78bfa',
  purpleDark: '#8b5cf6',
  coral: '#fb923c',
  pink: '#f472b6',

  // ── Text ──
  text: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  textDark: '#1e293b',

  // ── Borders ──
  border: '#334155',
  borderLight: '#475569',
  borderFocus: '#34d399',
  pixelBorder: '#0f172a',

  // ── Warm parchment tones ──
  cream: '#fef3c7',
  warmWhite: '#fffbeb',

  // ── Overlay ──
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.4)',

  // ── Status ──
  taken: '#34d399',
  pending: '#fbbf24',
  overdue: '#f87171',
  skipped: '#64748b',

  // ── Basics ──
  transparent: 'transparent',
  white: '#ffffff',
  black: '#000000',
} as const;

export type ColorName = keyof typeof colors;
