import { primitives } from './primitives';
import { createTypoConfig } from './typography';

const lightColors = {
  bg: {
    base: primitives.color.cream[100],
    surface: primitives.color.white,
    muted: primitives.color.gray[100],
    scrim: primitives.color.scrim,
  },

  text: {
    primary: primitives.color.cream[900],
    secondary: primitives.color.cream[600],
    muted: primitives.color.cream[500],
    disabled: primitives.color.cream[300],
  },

  primary: {
    main: primitives.color.orange[500],
    onPrimary: primitives.color.white,
  },

  secondary: {
    main: primitives.color.gray[700],
    onSecondary: primitives.color.white,
  },

  feedback: {
    warning: primitives.color.yellow[500],
    error: primitives.color.red[500],
  },

  shadow: {
    card: `${primitives.shadow.xs} ${primitives.color.black}08`, // 투명도 3%
    elevated: `${primitives.shadow.lg} ${primitives.color.black}1A`, // 투명도 10%
  },
} as const;

/** light를 기준으로 한 테마 컬러 형태. dark에 키가 빠지거나 남으면 컴파일 에러가 난다. */
type ThemeColorShape = {
  [Group in keyof typeof lightColors]: Record<keyof (typeof lightColors)[Group], string>;
};

const darkColors = {
  bg: {
    base: primitives.color.gray[950],
    surface: primitives.color.gray[900],
    muted: primitives.color.gray[700],
    scrim: primitives.color.scrim,
  },

  text: {
    primary: primitives.color.white,
    secondary: primitives.color.gray[400],
    muted: primitives.color.gray[500],
    disabled: primitives.color.gray[600],
  },

  primary: {
    main: primitives.color.orange[500],
    onPrimary: primitives.color.white,
  },

  secondary: {
    main: primitives.color.gray[800],
    onSecondary: primitives.color.white,
  },

  feedback: {
    warning: primitives.color.yellow[400],
    error: primitives.color.red[400],
  },

  shadow: {
    card: `${primitives.shadow.xs} ${primitives.color.black}26`, // 투명도 15%
    elevated: `${primitives.shadow.lg} ${primitives.color.black}66`, // 투명도 40%
  },
} as const satisfies ThemeColorShape;

export const semantics = {
  color: {
    light: lightColors,
    dark: darkColors,
  },

  typography: {
    hero: createTypoConfig('4xl', '700', 'tight'), // 36px
    title1: createTypoConfig('3xl', '700', 'tight'), // 30px
    title2: createTypoConfig('2xl', '700', 'snug'), // 24px
    title3: createTypoConfig('xl', '600', 'normal'), // 20px
    subtitle1: createTypoConfig('lg', '600', 'normal'), // 18px
    subtitle2: createTypoConfig('md', '600', 'normal'), // 16px
    body1: createTypoConfig('md', '400', 'normal'), // 16px
    body2: createTypoConfig('sm', '400', 'normal'), // 14px
    label: createTypoConfig('sm', '500', 'normal'), // 14px
    caption1: createTypoConfig('xs', '400', 'wide'), // 12px
    caption2: createTypoConfig('2xs', '400', 'wide'), // 11px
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
    // 컴포넌트 단위 z-index
    localOverlay: 20,
    floating: 30,

    // 전역 단위 z-index (1000 이상은 서드파티 라이브러리·내비게이션 보더·모달 위에 그리기 위한 대역)
    overlay: 1200,
    system: 1400, // 토스트, 시스템 알림
  },
} as const;

export type ThemeColors = typeof semantics.color.light;
export type TextColorToken = keyof ThemeColors['text'];
export type TypographyToken = keyof typeof semantics.typography;
export type RadiusToken = keyof typeof semantics.radius;
export type SpacingToken = keyof typeof semantics.spacing;
export type ZIndexToken = keyof typeof semantics.zIndex;
export type ShadowToken = keyof ThemeColors['shadow'];
