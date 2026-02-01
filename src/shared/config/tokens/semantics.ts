import {
  type LetterSpacingToken,
  primitives,
  type PrimitiveTypoToken,
  type TypoWeight,
} from './primitives';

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
      },

      icon: {
        default: primitives.color.slate[400],
        active: primitives.color.slate[700],
        inverse: primitives.color.base.white,
      },

      border: {
        default: primitives.color.cream[400],
        subtle: primitives.color.cream[300],
        strong: primitives.color.slate[300],
      },

      primary: {
        main: primitives.color.blaze[500],
        light: primitives.color.blaze[100],
        dark: primitives.color.blaze[700],
        onPrimary: primitives.color.base.white,
        container: primitives.color.blaze[50],
        onContainer: primitives.color.blaze[800],
      },

      secondary: {
        main: primitives.color.gold[400],
        light: primitives.color.gold[100],
        dark: primitives.color.gold[700],
        onSecondary: primitives.color.slate[900],
        container: primitives.color.gold[50],
        onContainer: primitives.color.gold[700],
      },

      tertiary: {
        main: primitives.color.blaze[500],
        light: primitives.color.blaze[100],
        dark: primitives.color.blaze[600],
        onTertiary: primitives.color.base.white,
        container: primitives.color.blaze[50],
        onContainer: primitives.color.blaze[700],
      },

      feedback: {
        success: primitives.color.green[500],
        successContainer: primitives.color.green[50],
        warning: primitives.color.amber[500],
        warningContainer: primitives.color.amber[50],
        error: primitives.color.red[500],
        errorContainer: primitives.color.red[50],
        info: primitives.color.blue[500],
        infoContainer: primitives.color.blue[50],
      },

      link: {
        default: primitives.color.blaze[500],
        hover: primitives.color.blaze[700],
      },

      interactive: {
        liked: primitives.color.blaze[500],
        bookmark: primitives.color.gold[400],
      },
    },

    dark: {
      bg: {
        base: primitives.color.slate[900],
        surface: primitives.color.slate[900],
      },

      text: {
        primary: primitives.color.cream[50],
        secondary: primitives.color.cream[500],
        muted: primitives.color.cream[600],
        inverse: primitives.color.slate[900],
      },

      icon: {
        default: primitives.color.cream[500],
        active: primitives.color.base.white,
        inverse: primitives.color.slate[900],
      },

      border: {
        default: primitives.color.slate[700],
        subtle: primitives.color.slate[800],
        strong: primitives.color.slate[600],
      },

      primary: {
        main: primitives.color.blaze[400],
        light: primitives.color.blaze[900],
        dark: primitives.color.blaze[300],
        onPrimary: primitives.color.slate[900],
        container: primitives.color.blaze[900],
        onContainer: primitives.color.blaze[100],
      },

      secondary: {
        main: primitives.color.gold[300],
        light: primitives.color.gold[900],
        dark: primitives.color.gold[200],
        onSecondary: primitives.color.slate[900],
        container: primitives.color.gold[900],
        onContainer: primitives.color.gold[100],
      },

      tertiary: {
        main: primitives.color.blaze[400],
        light: primitives.color.blaze[900],
        dark: primitives.color.blaze[300],
        onTertiary: primitives.color.slate[900],
        container: primitives.color.blaze[900],
        onContainer: primitives.color.blaze[100],
      },

      feedback: {
        success: primitives.color.green[400],
        successContainer: primitives.color.green[900],
        warning: primitives.color.amber[400],
        warningContainer: primitives.color.amber[900],
        error: primitives.color.red[400],
        errorContainer: primitives.color.red[900],
        info: primitives.color.blue[400],
        infoContainer: primitives.color.blue[900],
      },

      link: {
        default: primitives.color.blaze[400],
        hover: primitives.color.blaze[300],
      },

      interactive: {
        liked: primitives.color.blaze[400],
        bookmark: primitives.color.gold[300],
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
} as const;
