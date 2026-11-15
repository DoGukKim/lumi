/** 프레스 애니메이션과 터치 영역에 공통으로 쓰이는 인터랙션 상수. */

export const PRESS_SCALE = 0.96;
export const PRESSED_OPACITY = 0.7;
export const DISABLED_OPACITY = 0.4;
export const HIT_SLOP_SM = 8;
export const HIT_SLOP_MD = 10;

export const ANIMATION = {
  press: { duration: 100 },
  fade: { duration: 200 }, // 표시/숨김, 비활성 전환
  entrance: { duration: 300 },
  theme: { duration: 300 }, // 라이트/다크 배경 전환
  toast: {
    enter: { duration: 150 },
    exit: { duration: 250 },
  },
} as const;
