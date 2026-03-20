import { primitives } from './primitives';
import { semantics } from './semantics';

export const components = {
  button: {
    primary: {
      light: {
        background: semantics.color.light.primary.main,
        text: semantics.color.light.primary.onPrimary,
        border: semantics.color.light.border.transparent,
        backgroundPressed: semantics.color.light.primary.dark,
        backgroundDisabled: semantics.color.light.secondary.disabled,
        textDisabled: semantics.color.light.text.disabled,
        borderDisabled: semantics.color.light.border.transparent,
      },
      dark: {
        background: semantics.color.dark.primary.main,
        text: semantics.color.dark.primary.onPrimary,
        border: semantics.color.dark.border.transparent,
        backgroundPressed: semantics.color.dark.primary.dark,
        backgroundDisabled: semantics.color.dark.secondary.disabled,
        textDisabled: semantics.color.dark.text.disabled,
        borderDisabled: semantics.color.dark.border.transparent,
      },
    },
    dark: {
      light: {
        background: semantics.color.light.secondary.main,
        text: semantics.color.light.secondary.onSecondary,
        border: semantics.color.light.border.transparent,
        backgroundPressed: semantics.color.light.secondary.pressed,
        backgroundDisabled: semantics.color.light.secondary.disabled,
        textDisabled: semantics.color.light.text.disabled,
        borderDisabled: semantics.color.light.border.transparent,
      },
      dark: {
        background: semantics.color.dark.secondary.main,
        text: semantics.color.dark.secondary.onSecondary,
        border: semantics.color.dark.border.transparent,
        backgroundPressed: semantics.color.dark.secondary.pressed,
        backgroundDisabled: semantics.color.dark.secondary.disabled,
        textDisabled: semantics.color.dark.text.disabled,
        borderDisabled: semantics.color.dark.border.transparent,
      },
    },
    size: {
      xlarge: {
        height: primitives.spacing[56],
        paddingHorizontal: primitives.spacing[24],
        borderRadius: primitives.radius[16],
      },
      large: {
        height: primitives.spacing[48],
        paddingHorizontal: primitives.spacing[20],
        borderRadius: primitives.radius[12],
      },
      medium: {
        height: primitives.spacing[40],
        paddingHorizontal: primitives.spacing[16],
        borderRadius: primitives.radius[8],
      },
      small: {
        height: primitives.spacing[32],
        paddingHorizontal: primitives.spacing[12],
        borderRadius: primitives.radius[4],
      },
    },
    shape: {
      pill: primitives.radius.circle,
      square: 0,
    },
    pressOverlay: primitives.color.black,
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
  icon: {
    like: {
      on: {
        light: semantics.color.light.primary.main,
        dark: semantics.color.dark.primary.main,
      },
      off: {
        light: semantics.color.light.text.primary,
        dark: semantics.color.dark.text.primary,
      },
    },
  },
} as const;

export type ButtonVariant = keyof typeof components.button;
