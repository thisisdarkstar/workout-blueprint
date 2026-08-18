export const THEME = {
  background: '#0a0a0a',
  panel: '#1a1a1a',
  card: '#252525',
  border: '#333333',
  neon: '#00ff88',
  accent: '#ff3366',
  orange: '#ffaa00',
  cyan: '#00ccff',
  text: '#ffffff',
  textSecondary: '#888888',
  textMuted: '#666666',

  phase1: '#00ff88',
  phase2: '#ffaa00',
  phase3: '#ff3366',
  phase4: '#00ccff',
};

export const SHADOWS = {
  sm: { elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.18, shadowRadius: 3 },
  md: { elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 6 },
  lg: { elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12 },
  neon: (color) => ({ elevation: 6, shadowColor: color, shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 2 } }),
};

export const RADII = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

export const FONTS = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 21,
  xxl: 26,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};
