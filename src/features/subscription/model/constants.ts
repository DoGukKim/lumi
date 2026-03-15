export { ENTITLEMENT_ID } from '../api/constants';

export const PRODUCT_ID = 'lumi_premium_monthly';

export const PAYWALL_BENEFITS = [
  {
    icon: 'message-circle-plus',
    title: 'AI 루미와 자유로운 대화',
    description: '언제든 말씀에 대한 궁금한 점을 묻고 깊이 이해해요',
    popover: '매일 50달란트가 충전돼요. \n1달란트 = 1회 대화',
  },
  {
    icon: 'bell-plus',
    title: '더 많은 말씀 알림',
    description: '원하는 시간대에 하루 최대 10회 말씀 알림을 받아요',
  },
  {
    icon: 'lock-open',
    title: '모든 말씀 주제 잠금 해제',
    description: '루미가 준비한 모든 말씀 주제가 잠금 해제돼요',
    popover: '잠금된 9가지 말씀 주제가 모두 열려요',
  },
] as const;
