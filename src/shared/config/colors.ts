/**
 * 앱 전체에서 사용하는 색상 상수
 * 중앙화하여 일관성 유지 및 유지보수 용이
 */
export const COLORS = {
  // 기본 색상
  background: '#FFF8F0',
  content: '#2D3436',
  accent: '#FFBE98',

  // 투명도 변형
  contentMuted: 'rgba(45, 52, 54, 0.7)',
  contentFaint: 'rgba(45, 52, 54, 0.6)',
} as const;

export const GRADIENTS = {
  // Lume 브랜드 컬러 그라데이션 (Warm/Amber)
  affirmation: ['#FFFBEB', '#FDE68A'], // lume.50 -> lume.200
} as const;

export type ColorKey = keyof typeof COLORS;
