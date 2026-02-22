import { Platform } from 'react-native';

export const primitives = {
  color: {
    base: {
      white: '#FFFFFF',
      black: '#1A1A1A',
    },
    slate: {
      50: '#F7F9FC',
      100: '#E8EDF4',
      200: '#D0DAE6',
      300: '#A8B9CE',
      400: '#7590B0',
      500: '#4E6A8E',
      600: '#3F5573',
      700: '#2C3E5B',
      800: '#1D2A3F',
      900: '#101722',
      950: '#080B11',
    },
    cream: {
      50: '#FFFCFA',
      100: '#FFF8F2',
      200: '#FFEFE3',
      300: '#FFE4D1',
      400: '#F5D4BD',
      500: '#D9B9A0',
      600: '#B89878',
      700: '#8C7259',
      800: '#5C4A3A',
      900: '#362C24',
      950: '#1F1A15',
    },
    blaze: {
      50: '#FFF4ED',
      100: '#FFE5D4',
      200: '#FFCAAB',
      300: '#FF9F6B',
      400: '#FF7D45',
      500: '#FE4202',
      600: '#D93600',
      700: '#A62900',
      800: '#731C00',
      900: '#4D1200',
      950: '#2D0A00',
    },
    gray: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#E5E5E5',
      300: '#D4D4D4',
      400: '#A3A3A3',
      500: '#737373',
      600: '#525252',
      700: '#404040',
      800: '#2A2A2A',
      900: '#171717',
      950: '#0A0A0A',
    },
    red: {
      50: '#FEF2F2',
      100: '#FEE2E2',
      200: '#FECACA',
      300: '#FCA5A5',
      400: '#F87171',
      500: '#DC2626',
      600: '#B91C1C',
      700: '#991B1B',
      800: '#7F1D1D',
      900: '#631818',
      950: '#450A0A',
    },
    green: {
      50: '#ECFDF5',
      100: '#D1FAE5',
      200: '#A7F3D0',
      300: '#6EE7B7',
      400: '#34D399',
      500: '#10B981',
      600: '#059669',
      700: '#047857',
      800: '#065F46',
      900: '#064E3B',
      950: '#022C22',
    },
    yellow: {
      50: '#FFFEF0',
      100: '#FFFCD6',
      200: '#FFF8AD',
      300: '#FFF280',
      400: '#FFED52',
      500: '#FEDD00',
      600: '#D9BD00',
      700: '#B39B00',
      800: '#8C7A00',
      900: '#665900',
      950: '#403800',
    },
    blue: {
      50: '#EFF6FF',
      100: '#DBEAFE',
      200: '#BFDBFE',
      300: '#93C5FD',
      400: '#60A5FA',
      500: '#3B82F6',
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
      950: '#172554',
    },
  },
  typography: {
    weight: {
      bold: '700',
      semibold: '600',
      medium: '500',
      regular: '400',
    },
    size: {
      '4xl': { size: 36, lineHeightRatio: 1.25, scaleLimit: 48 },
      '3xl': { size: 30, lineHeightRatio: 1.33, scaleLimit: 42 },
      '2xl': { size: 26, lineHeightRatio: 1.35, scaleLimit: 38 },
      xl: { size: 22, lineHeightRatio: 1.41, scaleLimit: 35 },
      lg: { size: 18, lineHeightRatio: 1.44, scaleLimit: 32 },
      md: { size: 16, lineHeightRatio: 1.5, scaleLimit: 30 },
      sm: { size: 14, lineHeightRatio: 1.5, scaleLimit: 28 },
      xs: { size: 12, lineHeightRatio: 1.5, scaleLimit: 26 },
    },
    letterSpacing: {
      tighter: -1, // h1 (30px) - Display용
      tight: -0.25, // h2 (26px) - Headline용
      normal: 0, // body, label, h3-h4 - 기본값
      wide: 0.1, // caption (12px) - 작은 텍스트 가독성 향상
    },
    platformNormalize: Platform.select({
      android: {
        includeFontPadding: false,
      },
    }),
  },
  spacing: {
    0: 0,
    2: 2,
    4: 4,
    6: 6,
    8: 8,
    10: 10,
    12: 12,
    14: 14,
    16: 16,
    20: 20,
    24: 24,
    32: 32,
    40: 40,
    48: 48,
    56: 56,
    64: 64,
    72: 72,
    80: 80,
    96: 96,
  },
  radius: {
    0: 0,
    2: 2,
    4: 4,
    6: 6,
    8: 8,
    12: 12,
    16: 16,
    20: 20,
    24: 24,
    32: 32,
    circle: 9999,
  },
  zIndex: {
    10: 10,
    20: 20,
    30: 30,
    40: 40,
    50: 50,
    1000: 1000,
    1100: 1100,
    1200: 1200,
    1300: 1300,
    1400: 1400,
  },
  shadow: {
    xs: '0 1px 1px rgba(0, 0, 0, 0.01)',
    sm: '0 1px 1px rgba(0, 0, 0, 0.03)',
    lg: '0 2px 4px rgba(0, 0, 0, 0.15)',
  },
} as const;

export type PrimitiveTypoToken = keyof typeof primitives.typography.size;

export type TypoWeight =
  (typeof primitives.typography.weight)[keyof typeof primitives.typography.weight];

export type LetterSpacingToken = keyof typeof primitives.typography.letterSpacing;

export type SpacingToken = keyof typeof primitives.spacing;

export type RadiusToken = keyof typeof primitives.radius;

export type ZIndexToken = keyof typeof primitives.zIndex;

export type ShadowToken = keyof typeof primitives.shadow;
