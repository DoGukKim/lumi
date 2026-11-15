import { primitives } from './primitives';
import { semantics } from './semantics';

export const components = {
  button: {
    primary: {
      light: {
        background: semantics.color.light.primary.main,
        text: semantics.color.light.primary.onPrimary,
        textDisabled: semantics.color.light.text.disabled,
      },
      dark: {
        background: semantics.color.dark.primary.main,
        text: semantics.color.dark.primary.onPrimary,
        textDisabled: semantics.color.dark.text.disabled,
      },
    },
    dark: {
      light: {
        background: semantics.color.light.secondary.main,
        text: semantics.color.light.secondary.onSecondary,
        textDisabled: semantics.color.light.text.disabled,
      },
      dark: {
        background: semantics.color.dark.secondary.main,
        text: semantics.color.dark.secondary.onSecondary,
        textDisabled: semantics.color.dark.text.disabled,
      },
    },
    size: {
      xlarge: {
        height: primitives.spacing[56],
        paddingHorizontal: primitives.spacing[24],
        borderRadius: primitives.radius[16],
        typography: 'subtitle1',
      },
      large: {
        height: primitives.spacing[48],
        paddingHorizontal: primitives.spacing[20],
        borderRadius: primitives.radius[12],
        typography: 'subtitle2',
      },
      medium: {
        height: primitives.spacing[40],
        paddingHorizontal: primitives.spacing[16],
        borderRadius: primitives.radius[8],
        typography: 'label',
      },
      small: {
        height: primitives.spacing[32],
        paddingHorizontal: primitives.spacing[12],
        borderRadius: primitives.radius[4],
        typography: 'caption1',
      },
    },
    shape: {
      pill: primitives.radius.circle,
      square: 0,
    },
    pressOverlay: primitives.color.black,
    pressOverlayOpacity: 0.2,
  },
  switch: {
    primary: {
      light: {
        trackOn: semantics.color.light.primary.main,
        trackOff: primitives.color.gray[200],
        handle: primitives.color.white,
      },
      dark: {
        trackOn: semantics.color.dark.primary.main,
        trackOff: primitives.color.gray[600],
        handle: primitives.color.white,
      },
    },
    dark: {
      light: {
        trackOn: semantics.color.light.secondary.main,
        trackOff: primitives.color.gray[200],
        handle: primitives.color.white,
      },
      dark: {
        trackOn: semantics.color.dark.secondary.main,
        trackOff: primitives.color.gray[600],
        handle: primitives.color.white,
      },
    },
  },
  bottomSheet: {
    overlay: {
      color: `${primitives.color.black}20`,
    },
    container: {
      backgroundColor: {
        light: semantics.color.light.bg.base,
        dark: semantics.color.dark.bg.surface,
      },
      borderRadius: primitives.radius[24],
    },
    handle: {
      width: 46,
      height: 4,
      borderRadius: primitives.radius.circle,
      backgroundColor: {
        light: primitives.color.gray[700],
        dark: primitives.color.gray[700],
      },
      marginTop: primitives.spacing[12],
    },
  },
  // 토스트는 테마와 무관하게 어두운 스크림 위에 밝은 글자를 쓴다
  toast: {
    background: primitives.color.scrim,
    text: primitives.color.cream[50],
  },
  screen: {
    paddingHorizontal: primitives.spacing[20],
  },
} as const;
