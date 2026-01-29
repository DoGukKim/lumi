import { primitives, type PrimitiveTypoToken, type TypoWeight } from './primitives';

/**
 * Semantic Tokens (Intent-based)
 * Mapped to Global Primitives
 */

// ============================================================================
// Semantic Typography Config Type
// ============================================================================

/** Semantic typography token configuration */
export interface SemanticTypoConfig {
  size: number;
  lineHeightRatio: number;
  scaleLimit: number;
  weight: TypoWeight;
}

/** Helper to create semantic token from primitive token and weight */
function createSemanticToken(
  primitive: PrimitiveTypoToken,
  weight: TypoWeight,
): SemanticTypoConfig {
  const base = primitives.typography.size[primitive];
  return { ...base, weight };
}

// ============================================================================
// Semantics Object
// ============================================================================

export const semantics = {
  // ==========================================================================
  // Color Semantics
  // ==========================================================================
  color: {
    light: {
      bg: {
        primary: primitives.color.lume[50], // App background (Preview)
        base: primitives.color.stone[50], // General document background
        surface: primitives.color.base.white, // Cards, Panels
        interactive: primitives.color.lume[100],
      },
      text: {
        primary: primitives.color.stone[900], // Main Headings
        secondary: primitives.color.stone[500], // Subtitles, Labels
        inverse: primitives.color.base.white,
        onPrimary: primitives.color.stone[800], // Text on Primary color
      },
      icon: {
        default: primitives.color.stone[500],
        active: primitives.color.stone[900],
      },
      border: {
        default: primitives.color.stone[200],
        divider: primitives.color.stone[100],
      },
      action: {
        primary: primitives.color.lume[500],
        hover: primitives.color.lume[600],
        disabled: primitives.color.stone[200],
      },
      link: {
        default: primitives.color.blue[500],
        hover: primitives.color.blue[600],
      },
      interactive: {
        liked: primitives.color.red[500],
      },
    },

    dark: {
      bg: {
        primary: primitives.color.stone[900], // App background (Preview)
        base: primitives.color.stone[950], // General document background
        surface: primitives.color.stone[800], // Cards, Panels
        interactive: primitives.color.stone[700],
      },
      text: {
        primary: primitives.color.stone[50],
        secondary: primitives.color.stone[400], // Subtitles, Labels
        inverse: primitives.color.stone[900],
        onPrimary: primitives.color.stone[800], // Text on Primary color
      },
      icon: {
        default: primitives.color.stone[400],
        active: primitives.color.base.white,
      },
      border: {
        default: primitives.color.stone[700],
        divider: primitives.color.stone[800],
      },
      action: {
        primary: primitives.color.lume[500], // Keep brand color pop
        hover: primitives.color.lume[400], // Slightly lighter for visibility on dark
        disabled: primitives.color.stone[700],
      },
      link: {
        default: primitives.color.blue[500],
        hover: primitives.color.blue[600],
      },
      interactive: {
        liked: primitives.color.red[500],
      },
    },

    /** Gradient tokens for radial background (Verse screen candle glow effect) */
    gradient: {
      light: {
        center: primitives.color.stone[50], // #FAFAF9 - 균일한 밝은 배경
        middle: primitives.color.stone[50], // #FAFAF9 - 중앙과 동일 (균일하게)
        edge: primitives.color.stone[100], // #F5F5F4 - 아주 미묘한 비네팅만
      },
      dark: {
        center: 'rgba(113, 63, 18, 0.35)', // lume[900] 기반 - 부드러운 갈색 글로우 (opacity 낮춤)
        middle: primitives.color.stone[900], // #1C1917 - 어두운 전환
        edge: primitives.color.stone[950], // #0C0A09 - 거의 검정
      },
    },
  },

  // ==========================================================================
  // Typography Semantics
  // ==========================================================================
  typography: {
    // Headings (제목)
    h1: createSemanticToken('3xl', '700'),
    h2: createSemanticToken('2xl', '700'),
    h3: createSemanticToken('xl', '600'),
    h4: createSemanticToken('lg', '600'),

    // Body (본문)
    body1: createSemanticToken('md', '400'),
    body2: createSemanticToken('sm', '400'),

    // UI Elements
    label: createSemanticToken('sm', '500'),
    caption: createSemanticToken('xs', '400'),

    // Emphasis (강조)
    bodyBold: createSemanticToken('md', '600'),
    captionBold: createSemanticToken('xs', '600'),
  } satisfies Record<string, SemanticTypoConfig>,
} as const;

// ============================================================================
// Derived Types
// ============================================================================

/** Theme colors type */
export type ThemeColors = typeof semantics.color.light;

/** Gradient colors type */
export type GradientColors = typeof semantics.color.gradient.light;

/** Semantic typography token keys */
export type SemanticTypoToken = keyof typeof semantics.typography;

/** Typography token type (alias for SemanticTypoToken) */
export type TypoToken = SemanticTypoToken;

// ============================================================================
// Typography Utility Functions
// ============================================================================

/**
 * Get SemanticTypoConfig from a semantic token
 */
export function getTypoConfig(token: TypoToken): SemanticTypoConfig {
  return semantics.typography[token];
}

/**
 * Calculate base lineHeight (without scaling)
 * lineHeight = size * lineHeightRatio
 */
export function getBaseLineHeight(config: SemanticTypoConfig): number {
  return config.size * config.lineHeightRatio;
}
