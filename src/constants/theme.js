/**
 * theme.js
 * Minimalist dark design tokens inspired by Linear, Hevy, MacroFactor & Apple Fitness.
 * Deep OLED obsidian backgrounds, calm tonal separation, hairline dividers, and focused accents.
 */

export const THEME = {
  // Surfaces & Backgrounds
  background: '#08090d',       // Deep matte obsidian OLED base
  panel: '#101218',            // Secondary header & sheet surface
  panelGlass: 'rgba(16, 18, 24, 0.94)',
  card: '#13161f',             // Primary card surface
  cardGlass: 'rgba(19, 22, 31, 0.92)',
  surface: '#171b26',          // Interactive nested surface / input background
  cardHighlight: '#1a1f2c',    // Elevated active card surface
  surfaceSubtle: 'rgba(255, 255, 255, 0.03)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.06)',

  // Borders & Dividers
  cardBorder: 'rgba(255, 255, 255, 0.055)',
  border: 'rgba(255, 255, 255, 0.075)',
  borderLight: 'rgba(255, 255, 255, 0.11)',
  borderSubtle: 'rgba(255, 255, 255, 0.04)',

  // Core Brand & Accents
  neon: '#38bdf8',             // Crisp sky azure
  primary: '#38bdf8',
  accent: '#818cf8',           // Modern indigo (Refeed / Deload)
  orange: '#f59e0b',           // Warm amber (Streaks / Deficit / Timers)
  cyan: '#38bdf8',             // Sky cyan
  purple: '#a855f7',
  blue: '#38bdf8',
  rose: '#f43f5e',             // Coral (Peak overload / Warnings)
  emerald: '#10b981',          // Mint emerald (Completed sets & Level-up)

  // Typography
  text: '#f8fafc',             // Crisp white
  textSecondary: '#94a3b8',    // Calm slate
  textMuted: '#64748b',        // Muted metadata slate

  // 16-Week Periodization Phases
  phase1: '#38bdf8',
  phase2: '#818cf8',
  phase3: '#f43f5e',
  phase4: '#10b981',

  // Nutrition Periodization Accents
  deficit: '#f59e0b',
  maintenance: '#818cf8',
  fiber: '#a78bfa',

  // Floating Tab Bar
  tabBarBg: 'rgba(16, 18, 24, 0.95)',
  tabBarBorder: 'rgba(255, 255, 255, 0.07)',
  tabBarActivePill: 'rgba(56, 189, 248, 0.12)',
  tabBarActive: '#38bdf8',
  tabBarInactive: '#64748b',
};

export const SHADOWS = {
  sm: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 3,
  },
  md: {
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.20,
    shadowRadius: 6,
  },
  lg: {
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
  },
  floating: {
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
  },
  neon: (color = THEME.neon) => ({
    elevation: 3,
    shadowColor: color,
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  }),
};

export const RADII = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
  full: 999,
};

export const FONTS = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  hero: 30,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 22,
  xl: 30,
};

export const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };
