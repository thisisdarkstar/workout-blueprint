export const THEME = {
  background: '#090b0e',
  panel: '#12151c',
  panelGlass: 'rgba(18, 21, 28, 0.94)',
  card: '#161922',
  cardGlass: 'rgba(22, 25, 34, 0.88)',
  cardBorder: 'rgba(255, 255, 255, 0.06)',
  border: '#1e2330',
  borderLight: 'rgba(255, 255, 255, 0.08)',
  borderSubtle: 'rgba(255, 255, 255, 0.04)',

  neon: '#38bdf8', // Crisp Electric Azure brand accent
  primary: '#38bdf8',
  accent: '#818cf8', // Soft indigo
  orange: '#f59e0b', // Warm amber / gold for streaks & records
  cyan: '#38bdf8', // Azure / Sky cyan
  purple: '#818cf8', // Soft indigo
  blue: '#38bdf8',
  rose: '#f43f5e',
  emerald: '#10b981', // Clean mint/emerald for completed checks

  text: '#ffffff',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',

  phase1: '#38bdf8', // Phase 1: Foundation (Electric Azure)
  phase2: '#818cf8', // Phase 2: Growth (Soft Indigo)
  phase3: '#f43f5e', // Phase 3: Overload (Vibrant Coral/Rose)
  phase4: '#34d399', // Phase 4: Athletic Peak (Fresh Mint)

  surfaceSubtle: 'rgba(255, 255, 255, 0.03)',
  surfaceHighlight: 'rgba(255, 255, 255, 0.06)',

  // Floating tab bar tokens
  tabBarBg: '#12151c',
  tabBarBorder: 'rgba(255, 255, 255, 0.08)',
  tabBarActivePill: 'rgba(56, 189, 248, 0.15)',
  tabBarActive: '#38bdf8',
  tabBarInactive: '#64748b',
};

export const SHADOWS = {
  sm: { elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.18, shadowRadius: 3 },
  md: { elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 6 },
  lg: { elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 12 },
  floating: { elevation: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12 },
  neon: (color = THEME.neon) => ({
    elevation: 4,
    shadowColor: color,
    shadowOpacity: 0.22,
    shadowRadius: 8,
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
