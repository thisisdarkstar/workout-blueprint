/**
 * theme.js
 * Minimal, modern dark aesthetic inspired by Apple Fitness, Linear, and sleek Nordic design.
 * High contrast, refined typography, subtle micro-borders, and restrained color accents.
 */

export const THEME = {
  // Surfaces & Backgrounds
  background: '#090a0f',       // Deep matte obsidian
  panel: '#12141c',            // Elevated panel
  panelGlass: 'rgba(18, 20, 28, 0.96)',
  card: '#161924',             // Primary card surface
  cardGlass: 'rgba(22, 25, 36, 0.90)',
  cardHighlight: '#1d2232',    // Interactive/hover card surface
  surfaceSubtle: 'rgba(255, 255, 255, 0.03)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.06)',

  // Borders & Dividers
  cardBorder: 'rgba(255, 255, 255, 0.06)',
  border: '#1d212e',
  borderLight: 'rgba(255, 255, 255, 0.09)',
  borderSubtle: 'rgba(255, 255, 255, 0.04)',

  // Core Brand & Accents
  neon: '#38bdf8',             // Crisp sky cyan (Primary brand)
  primary: '#38bdf8',
  accent: '#818cf8',           // Modern indigo (Maintenance / energy reset)
  orange: '#f59e0b',           // Warm amber (Calories & streaks)
  cyan: '#38bdf8',             // Azure
  purple: '#a855f7',           // Purple
  blue: '#38bdf8',
  rose: '#f43f5e',             // Coral / peak overload
  emerald: '#10b981',          // Mint emerald (Success, completions)

  // Typography
  text: '#f8fafc',             // Crisp white
  textSecondary: '#94a3b8',    // Muted slate
  textMuted: '#64748b',        // Darker slate for hints & placeholders

  // 16-Week Periodization Phases
  phase1: '#38bdf8',           // Phase 1: Foundation (Sky Azure)
  phase2: '#818cf8',           // Phase 2: Work Capacity (Indigo)
  phase3: '#f43f5e',           // Phase 3: Strength & Density (Coral)
  phase4: '#10b981',           // Phase 4: Athletic Peak (Mint)

  // Nutrition Periodization Accents
  deficit: '#f59e0b',          // Deficit weeks (Amber)
  maintenance: '#818cf8',      // Maintenance refeed weeks (Indigo)
  fiber: '#a78bfa',            // Fiber tracker (Lavender/Violet)

  // Floating Tab Bar
  tabBarBg: '#12141d',
  tabBarBorder: 'rgba(255, 255, 255, 0.08)',
  tabBarActivePill: 'rgba(56, 189, 248, 0.12)',
  tabBarActive: '#38bdf8',
  tabBarInactive: '#64748b',
};

export const SHADOWS = {
  sm: {
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
  },
  md: {
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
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
    shadowOpacity: 0.20,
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
};

export const FONTS = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 25,
  hero: 32,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const HIT_SLOP = { top: 10, bottom: 10, left: 10, right: 10 };
