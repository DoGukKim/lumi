import { primitives } from './primitives';
import { createTypoConfig } from './typography';

export const semantics = {
  color: {
    light: {
      bg: {
        base: primitives.color.cream[100],
        surface: primitives.color.white,
        elevated: primitives.color.white,
        inverse: primitives.color.cream[900],
        muted: primitives.color.gray[100],
        scrim: primitives.color.scrim,
      },

      text: {
        primary: primitives.color.cream[900],
        secondary: primitives.color.cream[600],
        muted: primitives.color.cream[500],
        inverse: primitives.color.cream[50],
        disabled: primitives.color.cream[300],
      },

      primary: {
        main: primitives.color.orange[500],
        light: primitives.color.orange[100],
        dark: primitives.color.orange[600],
        onPrimary: primitives.color.white,
      },

      secondary: {
        main: primitives.color.gray[700],
        onSecondary: primitives.color.white,
        pressed: primitives.color.gray[600],
        disabled: primitives.color.cream[400],
      },

      border: {
        transparent: 'transparent',
        subtle: primitives.color.cream[200],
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

      shadow: {
        card: `${primitives.shadow.xs} ${primitives.color.black}08`, // 3% opacity
        cardProminent: `${primitives.shadow.sm} ${primitives.color.black}0D`, // 5% opacity
        elevated: `${primitives.shadow.lg} ${primitives.color.black}1A`, // 10% opacity
        modal: `${primitives.shadow.xl} ${primitives.color.black}1F`, // 12% opacity
      },
    },

    dark: {
      bg: {
        base: primitives.color.gray[950],
        surface: primitives.color.gray[900],
        elevated: primitives.color.gray[800],
        inverse: primitives.color.cream[50],
        muted: primitives.color.gray[700],
        scrim: primitives.color.scrim,
      },

      text: {
        primary: primitives.color.white,
        secondary: primitives.color.gray[400],
        muted: primitives.color.gray[500],
        inverse: primitives.color.white,
        disabled: primitives.color.gray[600],
      },

      primary: {
        main: primitives.color.orange[500],
        light: primitives.color.orange[900],
        dark: primitives.color.orange[600],
        onPrimary: primitives.color.white,
      },

      secondary: {
        main: primitives.color.gray[800],
        onSecondary: primitives.color.white,
        pressed: primitives.color.gray[700],
        disabled: primitives.color.gray[600],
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

      shadow: {
        card: `${primitives.shadow.xs} ${primitives.color.black}26`, // 15% opacity
        cardProminent: `${primitives.shadow.sm} ${primitives.color.black}33`, // 20% opacity
        elevated: `${primitives.shadow.lg} ${primitives.color.black}66`, // 40% opacity
        modal: `${primitives.shadow.xl} ${primitives.color.black}80`, // 50% opacity
      },
    },
  },

  typography: {
    // Display
    displayLarge: createTypoConfig('4xl', '700', 'tight'), // 36px

    // Headlines
    headlineLarge: createTypoConfig('3xl', '700', 'tight'), // 30px
    headlineMedium: createTypoConfig('2xl', '700', 'snug'), // 24px
    headlineSmall: createTypoConfig('xl', '600', 'normal'), // 20px

    // Titles
    titleMedium: createTypoConfig('lg', '600', 'normal'), // 18px
    titleSmall: createTypoConfig('md', '600', 'normal'), // 16px

    // Body
    bodyLarge: createTypoConfig('md', '400', 'normal'), // 16px
    bodyMedium: createTypoConfig('sm', '400', 'normal'), // 14px

    // Label
    labelLarge: createTypoConfig('sm', '500', 'normal'), // 14px

    // Caption
    captionMedium: createTypoConfig('xs', '400', 'wide'), // 12px
    captionSmall: createTypoConfig('2xs', '400', 'wide'), // 11px
  },

  radius: {
    xs: primitives.radius[4],
    sm: primitives.radius[8],
    md: primitives.radius[12],
    lg: primitives.radius[16],
    xl: primitives.radius[24],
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
    // Component-level z-index
    base: 0,
    local: 10,
    localOverlay: 20,
    floating: 30,
    elevated: 40,
    dropdown: 50,
    sticky: 100,

    // Global-level z-index (1000+ is used to render above 3rd-party libs, navigation borders, or modals)
    overlay: 1200,
    modal: 1300,
    system: 1400, // Toasts, system alerts
    toast: 1500,
  },
} as const;

export type ThemeColors = typeof semantics.color.light;
export type TextColorToken = keyof ThemeColors['text'];
export type TypographyToken = keyof typeof semantics.typography;
export type RadiusToken = keyof typeof semantics.radius;
export type SpacingToken = keyof typeof semantics.spacing;
export type ZIndexToken = keyof typeof semantics.zIndex;
export type ShadowToken = keyof ThemeColors['shadow'];
