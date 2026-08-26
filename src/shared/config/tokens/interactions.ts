/** 프레스 애니메이션과 터치 영역에 공통으로 쓰이는 인터랙션 상수. */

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
