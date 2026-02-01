import { Platform } from 'react-native';

export const primitives = {
  color: {
    base: {
      white: '#FFFFFF',
      black: '#101722',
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
    gold: {
      50: '#FFFBEB',
      100: '#FFF4CC',
      200: '#FFE999',
      300: '#FFDB5C',
      400: '#FABD02',
      500: '#D9A302',
      600: '#B38602',
      700: '#8C6902',
      800: '#5C4501',
      900: '#362901',
      950: '#1F1700',
    },
    blaze: {
      50: '#FFF4ED',
      100: '#FFE5D4',
      200: '#FFCAAB',
      300: '#FF9F6B',
      400: '#FF6A2F',
      500: '#FE4202',
      600: '#D93600',
      700: '#A62900',
      800: '#731C00',
      900: '#4D1200',
      950: '#2D0A00',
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
    amber: {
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
      950: '#451A03',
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

  spacing: {},
  radius: {},
} as const;

export type PrimitiveTypoToken = keyof typeof primitives.typography.size;

export type TypoWeight =
  (typeof primitives.typography.weight)[keyof typeof primitives.typography.weight];

export type LetterSpacingToken = keyof typeof primitives.typography.letterSpacing;
