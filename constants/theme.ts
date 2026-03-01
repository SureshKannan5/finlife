// FinLife — Tactile Maximalism Design System
// Deep navy base + neon green accent + chrome highlights

export const Colors = {
  // Base
  background: '#0A0E1A',
  surface: '#111827',
  surfaceElevated: '#1A2236',
  surfaceGlass: 'rgba(255,255,255,0.06)',

  // Accent
  neonGreen: '#00FF88',
  neonGreenDim: '#00CC6A',
  neonGreenGlow: 'rgba(0,255,136,0.25)',

  // Chrome/Metallic
  chrome: '#C0C8D8',
  chromeLight: '#E8EDF5',
  chromeDark: '#8892A4',

  // Category Colors (vibrant for pie chart)
  chit: '#FF6B6B',        // coral red
  gym: '#4ECDC4',         // teal
  rent: '#FFE66D',        // yellow
  food: '#FF8C42',        // orange
  shopping: '#C77DFF',    // purple
  others: '#74B9FF',      // blue
  savings: '#00FF88',     // neon green

  // Text
  textPrimary: '#F0F4FF',
  textSecondary: '#8892A4',
  textMuted: '#4A5568',

  // Status
  success: '#00FF88',
  warning: '#FFB347',
  danger: '#FF4757',
  info: '#74B9FF',

  // Gradients (defined as arrays for LinearGradient)
  gradientNavy: ['#0A0E1A', '#111827'],
  gradientGreen: ['#00FF88', '#00CC6A'],
  gradientChit: ['#FF6B6B', '#FF4757'],
  gradientFood: ['#FF8C42', '#FF6B35'],
  gradientRent: ['#FFE66D', '#FFC947'],
  gradientGym: ['#4ECDC4', '#26A69A'],
  gradientShopping: ['#C77DFF', '#9B59B6'],
  gradientCard: ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)'],
};

export const Fonts = {
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 18,
    xl: 22,
    xxl: 28,
    xxxl: 36,
    display: 48,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    heavy: '800' as const,
    black: '900' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radii = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  full: 9999,
};

export const Shadows = {
  glowGreen: {
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 20,
  },
  glowRed: {
    shadowColor: '#FF4757',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 15,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  button: {
    shadowColor: '#00FF88',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const CategoryConfig: Record<
  string,
  { label: string; color: string; emoji: string; gradient: string[] }
> = {
  chit: {
    label: 'Chit',
    color: Colors.chit,
    emoji: '🏦',
    gradient: Colors.gradientChit,
  },
  gym: {
    label: 'Gym',
    color: Colors.gym,
    emoji: '💪',
    gradient: Colors.gradientGym,
  },
  rent: {
    label: 'Rent & Bills',
    color: Colors.rent,
    emoji: '🏠',
    gradient: Colors.gradientRent,
  },
  food: {
    label: 'Food',
    color: Colors.food,
    emoji: '🍱',
    gradient: Colors.gradientFood,
  },
  shopping: {
    label: 'Shopping',
    color: Colors.shopping,
    emoji: '🛍️',
    gradient: Colors.gradientShopping,
  },
  others: {
    label: 'Others',
    color: Colors.others,
    emoji: '📦',
    gradient: ['#74B9FF', '#0984E3'],
  },
};
