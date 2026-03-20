/** Shared interaction constants for press animations and touch targets. */

export const PRESS_SCALE = 0.96;
export const DISABLED_OPACITY = 0.4;
export const HIT_SLOP_SM = 8;
export const HIT_SLOP_MD = 10;

export const ANIMATION = {
  press: { duration: 100 },
  entrance: { duration: 300 },
  toast: {
    enter: { duration: 150 },
    exit: { duration: 250 },
  },
} as const;
