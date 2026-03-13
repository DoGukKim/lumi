export { ENTITLEMENT_ID } from '../api/constants';

export const PRODUCT_ID = 'lumi_premium_monthly';

export const PAYWALL_COPY = {
  heroTitle: '루미 프리미엄',
  heroSubtitle: '더 깊은 묵상을 위한\n특별한 경험',
  ctaButton: '월 4,900원으로 시작하기',
  price: '월 4,900원',
  benefits: [
    {
      icon: 'flame' as const,
      title: '루미 AI 무제한',
      description: '말씀에 대한 질문, 제한 없이 자유롭게',
    },
    {
      icon: 'mail-outline' as const,
      title: '말씀 편지 무제한',
      description: '소중한 사람에게 말씀을 전해보세요',
    },
    {
      icon: 'sparkles' as const,
      title: '앞으로 추가될 모든 기능',
      description: '새로운 프리미엄 기능을 가장 먼저 만나보세요',
    },
  ],
  restorePurchases: '구매 복원',
  terms: '이용약관',
  privacy: '개인정보 처리방침',
  toastPurchaseSuccess: '프리미엄이 활성화되었어요!',
  toastPurchaseCancelled: '구매가 취소되었어요',
  toastPurchaseFailed: '구매 중 오류가 발생했어요',
  toastRestoreSuccess: '구매가 복원되었어요!',
  toastRestoreNone: '복원할 구매 내역이 없어요',
  toastRestoreFailed: '복원 중 오류가 발생했어요',
  toastNotReady: '아직 준비 중이에요',
} as const;
