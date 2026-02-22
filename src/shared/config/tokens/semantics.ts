import {
  type LetterSpacingToken,
  primitives,
  type PrimitiveTypoToken,
  type TypoWeight,
} from './primitives';

export const semantics = {
  color: {
    light: {
      bg: {
        base: primitives.color.cream[100],
        surface: primitives.color.base.white,
      },

      text: {
        primary: primitives.color.slate[700],
        secondary: primitives.color.slate[500],
        muted: primitives.color.slate[400],
        inverse: primitives.color.base.white,
        disabled: primitives.color.slate[300],
      },

      primary: {
        main: primitives.color.blaze[500],
        light: primitives.color.blaze[100],
        dark: primitives.color.blaze[600],
        onPrimary: primitives.color.base.white,
      },

      secondary: {
        main: primitives.color.slate[700],
        onSecondary: primitives.color.base.white,
        pressed: primitives.color.slate[600],
        disabled: primitives.color.cream[400],
      },

      border: {
        transparent: 'transparent',
      },

      feedback: {
        success: primitives.color.green[500],
        successContainer: primitives.color.green[50],
        warning: primitives.color.yellow[500],
        warningContainer: primitives.color.yellow[50],
        error: primitives.color.red[500],
        errorContainer: primitives.color.red[50],
        info: primitives.color.blue[500],
        infoContainer: primitives.color.blue[50],
      },
    },

    dark: {
      bg: {
        base: primitives.color.base.black,
        surface: primitives.color.gray[800],
      },

      text: {
        primary: primitives.color.base.white,
        secondary: primitives.color.gray[400],
        muted: primitives.color.gray[500],
        inverse: primitives.color.base.white,
        disabled: primitives.color.gray[600],
      },

      primary: {
        main: primitives.color.blaze[500],
        light: primitives.color.blaze[100],
        dark: primitives.color.blaze[600],
        onPrimary: primitives.color.base.white,
      },

      secondary: {
        main: primitives.color.gray[800],
        onSecondary: primitives.color.base.white,
        pressed: primitives.color.gray[700],
        disabled: primitives.color.gray[400],
      },

      border: {
        transparent: 'transparent',
      },

      feedback: {
        success: primitives.color.green[400],
        successContainer: primitives.color.green[900],
        warning: primitives.color.yellow[400],
        warningContainer: primitives.color.yellow[900],
        error: primitives.color.red[400],
        errorContainer: primitives.color.red[900],
        info: primitives.color.blue[400],
        infoContainer: primitives.color.blue[900],
      },
    },
  },

  typography: {
    // Headings (제목)
    display: createSemanticToken('4xl', '700', 'tighter'), // 36px → letterSpacing: -1
    h1: createSemanticToken('3xl', '700', 'tighter'), // 30px → letterSpacing: -1
    h2: createSemanticToken('2xl', '700', 'tight'), // 26px → letterSpacing: -0.25
    h3: createSemanticToken('xl', '600', 'normal'), // 22px → letterSpacing: 0
    h4: createSemanticToken('lg', '600', 'normal'), // 18px → letterSpacing: 0

    // Body (본문)
    body1: createSemanticToken('md', '400', 'normal'), // 16px → letterSpacing: 0
    body2: createSemanticToken('sm', '400', 'normal'), // 14px → letterSpacing: 0

    // UI Elements
    label: createSemanticToken('sm', '500', 'normal'), // 14px → letterSpacing: 0
    caption: createSemanticToken('xs', '400', 'wide'), // 12px → letterSpacing: 0.1

    // Emphasis (강조)
    bodyBold: createSemanticToken('md', '600', 'normal'), // 16px → letterSpacing: 0
    captionBold: createSemanticToken('xs', '600', 'wide'), // 12px → letterSpacing: 0.1
  },

  radius: {
    xs: primitives.radius[4],
    sm: primitives.radius[8],
    md: primitives.radius[12],
    lg: primitives.radius[16],
    xl: primitives.radius[20],
    '2xl': primitives.radius[24],
    round: primitives.radius.circle,
  },
  spacing: {
    '3xs': primitives.spacing[2],
    '2xs': primitives.spacing[4],
    xs: primitives.spacing[8],
    sm: primitives.spacing[12],
    md: primitives.spacing[16],
    lg: primitives.spacing[20],
    xl: primitives.spacing[24],
    '2xl': primitives.spacing[32],
    '3xl': primitives.spacing[40],
    '4xl': primitives.spacing[48],
    '5xl': primitives.spacing[64],
    '6xl': primitives.spacing[80],
  },
  zIndex: {
    local: primitives.zIndex[10],
    localOverlay: primitives.zIndex[20],
    floating: primitives.zIndex[30],
    elevated: primitives.zIndex[40],
    overlay: primitives.zIndex[1200],
    system: primitives.zIndex[1400],
  },
  safeArea: {
    header: {
      base: primitives.spacing[10],
      floating: primitives.spacing[16],
      expanded: primitives.spacing[72],
    },
    content: {
      bottomOffset: primitives.spacing[10],
      bottomMin: primitives.spacing[10],
    },
  },
  shadow: {
    card: primitives.shadow.xs,
    cardProminent: primitives.shadow.sm,
    floating: primitives.shadow.sm,
    elevated: primitives.shadow.lg,
  },
} as const;

export interface SemanticTypoConfig {
  size: number;
  lineHeightRatio: number;
  scaleLimit: number;
  weight: TypoWeight;
  letterSpacing: number;
}

export type ThemeColors = typeof semantics.color.light;
export type TextColorToken = keyof typeof semantics.color.light.text;
export type TypoToken = keyof typeof semantics.typography;
export type SemanticRadiusToken = keyof typeof semantics.radius;
export type SemanticSpacingToken = keyof typeof semantics.spacing;
export type SemanticZIndexToken = keyof typeof semantics.zIndex;
export type SemanticShadowToken = keyof typeof semantics.shadow;

function createSemanticToken(
  primitive: PrimitiveTypoToken,
  weight: TypoWeight,
  letterSpacingToken: LetterSpacingToken,
): SemanticTypoConfig {
  const base = primitives.typography.size[primitive];
  const letterSpacing = primitives.typography.letterSpacing[letterSpacingToken];
  return { ...base, weight, letterSpacing };
}

export function getTypoConfig(token: TypoToken): SemanticTypoConfig {
  return semantics.typography[token];
}
