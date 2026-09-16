export const THEME = {
  background: '#090a0f',
  panel: '#13141a',
  panelGlass: 'rgba(19, 20, 26, 0.92)',
  card: '#1b1c24',
  cardGlass: 'rgba(27, 28, 36, 0.85)',
  cardBorder: '#282a36',
  border: '#262833',
  borderLight: 'rgba(255, 255, 255, 0.1)',
  borderSubtle: 'rgba(255, 255, 255, 0.05)',

  neon: '#00ff88',
  accent: '#ff3366',
  orange: '#ffaa00',
  cyan: '#00ccff',
  purple: '#a855f7',
  blue: '#3b82f6',

  text: '#ffffff',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',

  phase1: '#00ff88',
  phase2: '#ffaa00',
  phase3: '#ff3366',
  phase4: '#00ccff',

  surfaceSubtle: 'rgba(255, 255, 255, 0.03)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.08)',
};

export const SHADOWS = {
  sm: { elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.22, shadowRadius: 3 },
  md: { elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.35, shadowRadius: 8 },
  lg: { elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 16 },
  neon: (color = THEME.neon) => ({
    elevation: 6,
    shadowColor: color,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  }),
};

export const RADII = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 };

export const FONTS = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 21,
  xxl: 26,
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
