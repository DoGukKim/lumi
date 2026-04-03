export interface ReviewItem {
  id: string;
  title: string;
  rating: number;
  body: string;
}

export const PAYWALL_REVIEWS: ReviewItem[] = [
  {
    id: 'review-1',
    title: '묵상의 깊이가 달라집니다',
    rating: 5,
    body: '말씀을 읽다 궁금한 게 생기면 바로 물어볼 수 있어서 좋습니다. 구절의 깊은 의미를 알게 되니 전보다 훨씬 깊은 묵상을 할 수 있게 됐어요.',
  },
  {
    id: 'review-2',
    title: '말씀이 일상이 되는 경험',
    rating: 5,
    body: '일상에서 말씀을 잊게 되는 게 마음이 쓰였는데, \n알림으로 말씀을 자주 받을 수 있어서 좋아요.\n',
  },
  {
    id: 'review-3',
    title: '이런 성경 앱을 찾고 있었어요',
    rating: 5,
    body: '성경을 통째로 읽을 엄두가 안 났는데, 주제별로 한 구절씩 볼 수 있어서 매일 부담 없이 말씀을 접할 수 있어 너무 좋아요. ❤️',
  },
  {
    id: 'review-4',
    title: '소그룹 준비 시간이 반으로 줄었어요!',
    rating: 5,
    body: '매주 소그룹 나눔 준비하느라 2~3시간씩 걸렸는데, 루미한테 물어보면 핵심을 딱 정리해줘서 준비가 훨씬 수월해졌습니다. 👍🏻',
  },
];
