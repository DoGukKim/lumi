import { Platform } from 'react-native';

/**
 * Global Primitives (Raw Values)
 * Design system foundation - colors and typography
 */

// ============================================================================
// Primitive Typography Config Type
// ============================================================================

/** Primitive typography size configuration */
export interface PrimitiveTypoSizeConfig {
  size: number;
  lineHeightRatio: number; // size 대비 lineHeight 비율 (예: 1.4)
  scaleLimit: number; // 접근성 스케일링 시 최대 크기 제한
}

// ============================================================================
// Primitives Object
// ============================================================================

export const primitives = {
  // ==========================================================================
  // Color Primitives
  // ==========================================================================
  color: {
    base: {
      white: '#FFFFFF',
      black: '#000000',
    },
    // Warm gray scale (stone from Tailwind)
    stone: {
      50: '#FAFAF9',
      100: '#F5F5F4',
      200: '#E7E5E4',
      300: '#D6D3D1',
      400: '#A8A29E',
      500: '#78716C',
      600: '#57534E',
      700: '#44403C',
      800: '#292524',
      900: '#1C1917',
      950: '#0C0A09',
    },
    // Interactive colors
    blue: {
      500: '#0a7ea4', // Link color
      600: '#0369a1', // Link hover
    },
    red: {
      500: '#e74c3c', // Liked state
    },
    // Brand color (warm amber)
    lume: {
      50: '#FFFBEB',
      100: '#FEF3C7',
      200: '#FDE68A',
      300: '#FCD34D',
      400: '#FBBF24',
      500: '#F59E0B',
      600: '#D97706',
      700: '#B45309',
      800: '#92400E',
      900: '#78350F',
    },
  },

  // ==========================================================================
  // Typography Primitives
  // ==========================================================================
  typography: {
    /** Font weight values */
    weight: {
      bold: '700',
      semibold: '600',
      medium: '500',
      regular: '400',
    },

    /** Font family by platform */
    family: {
      kor: Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' }),
      eng: Platform.select({ ios: 'System', android: 'sans-serif', default: 'sans-serif' }),
    },

    /** Typography size tokens */
    size: {
      '3xl': { size: 30, lineHeightRatio: 1.33, scaleLimit: 42 },
      '2xl': { size: 26, lineHeightRatio: 1.35, scaleLimit: 38 },
      xl: { size: 22, lineHeightRatio: 1.41, scaleLimit: 35 },
      lg: { size: 18, lineHeightRatio: 1.44, scaleLimit: 32 },
      md: { size: 16, lineHeightRatio: 1.5, scaleLimit: 30 },
      sm: { size: 14, lineHeightRatio: 1.5, scaleLimit: 28 },
      xs: { size: 12, lineHeightRatio: 1.5, scaleLimit: 26 },
    } satisfies Record<string, PrimitiveTypoSizeConfig>,
  },
} as const;

// ============================================================================
// Derived Types
// ============================================================================

/** Primitive typography size token keys */
export type PrimitiveTypoToken = keyof typeof primitives.typography.size;

/** Font weight type derived from primitives */
export type TypoWeight =
  (typeof primitives.typography.weight)[keyof typeof primitives.typography.weight];
