import { primitives } from './primitives';
import { semantics, type ThemeColors } from './semantics';

function resolveByTheme<T>(
  pick: (colors: ThemeColors) => T,
): Record<keyof typeof semantics.color, T> {
  return {
    light: pick(semantics.color.light),
    dark: pick(semantics.color.dark),
  };
}

export const components = {
  button: {
    primary: resolveByTheme((colors) => ({
      background: colors.primary.main,
      text: colors.primary.onPrimary,
      textDisabled: colors.text.disabled,
      pressOverlay: colors.overlay.pressed,
    })),
    secondary: resolveByTheme((colors) => ({
      background: colors.secondary.main,
      text: colors.secondary.onSecondary,
      textDisabled: colors.text.disabled,
      pressOverlay: colors.overlay.pressed,
    })),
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
    pressOverlayOpacity: 0.2,
  },
  switch: {
    primary: resolveByTheme((colors) => ({
      trackOn: colors.primary.main,
      trackOff: colors.control.trackOff,
      handle: colors.control.thumb,
    })),
    secondary: resolveByTheme((colors) => ({
      trackOn: colors.secondary.main,
      trackOff: colors.control.trackOff,
      handle: colors.control.thumb,
    })),
  },
  bottomSheet: {
    overlay: {
      color: resolveByTheme((colors) => colors.overlay.scrim),
    },
    container: {
      backgroundColor: resolveByTheme((colors) => colors.bg.elevated),
      borderRadius: primitives.radius[24],
    },
    handle: {
      width: 46,
      height: 4,
      borderRadius: primitives.radius.circle,
      backgroundColor: resolveByTheme((colors) => colors.control.grabber),
      marginTop: primitives.spacing[12],
    },
  },
  toast: {
    background: resolveByTheme((colors) => colors.bg.inverse),
    text: resolveByTheme((colors) => colors.text.inverse),
    paddingHorizontal: primitives.spacing[20],
  },
} as const;
