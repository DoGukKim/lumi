import { primitives } from './primitives';

/**
 * Semantic Tokens (Intent-based)
 * Mapped to Global Primitives
 */

export const lightTheme = {
  bg: {
    primary: primitives.lume[50], // App background (Preview)
    base: primitives.stone[50], // General document background
    surface: primitives.base.white, // Cards, Panels
    interactive: primitives.lume[100],
  },
  text: {
    primary: primitives.stone[900], // Main Headings
    secondary: primitives.stone[500], // Subtitles, Labels
    inverse: primitives.base.white,
    onPrimary: primitives.stone[800], // Text on Primary color
  },
  icon: {
    default: primitives.stone[500],
    active: primitives.stone[900],
  },
  border: {
    default: primitives.stone[200],
    divider: primitives.stone[100],
  },
  action: {
    primary: primitives.lume[500],
    hover: primitives.lume[600],
    disabled: primitives.stone[200],
  },
} as const;

export const darkTheme = {
  bg: {
    primary: primitives.stone[900], // App background (Preview)
    base: primitives.stone[950], // General document background
    surface: primitives.stone[800], // Cards, Panels
    interactive: primitives.stone[700],
  },
  text: {
    primary: primitives.stone[50],
    secondary: primitives.stone[400], // Subtitles, Labels
    inverse: primitives.stone[900],
    onPrimary: primitives.stone[800], // Text on Primary color (same as light usually, or adjusted)
  },
  icon: {
    default: primitives.stone[400],
    active: primitives.base.white,
  },
  border: {
    default: primitives.stone[700],
    divider: primitives.stone[800],
  },
  action: {
    primary: primitives.lume[500], // Keep brand color pop
    hover: primitives.lume[400], // Slightly lighter for visibility on dark
    disabled: primitives.stone[700],
  },
} as const;

export type ThemeColors = typeof lightTheme;

/**
 * Gradient Tokens for Radial Background
 * Used for Verse screen candle glow effect
 */
export const gradientTokens = {
  light: {
    center: primitives.stone[50], // #FAFAF9 - 균일한 밝은 배경
    middle: primitives.stone[50], // #FAFAF9 - 중앙과 동일 (균일하게)
    edge: primitives.stone[100], // #F5F5F4 - 아주 미묘한 비네팅만
  },
  dark: {
    center: 'rgba(113, 63, 18, 0.35)', // lume[900] 기반 - 부드러운 갈색 글로우 (opacity 낮춤)
    middle: primitives.stone[900], // #1C1917 - 어두운 전환
    edge: primitives.stone[950], // #0C0A09 - 거의 검정
  },
} as const;

export type GradientColors = (typeof gradientTokens)['light'];
