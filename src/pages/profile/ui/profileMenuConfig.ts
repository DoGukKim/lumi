import { openStoreReview } from '@/features/store-review';
import { openSubscriptionManagement } from '@/features/subscription';

export type ProfileMenuIconName =
  | 'theme'
  | 'notification'
  | 'widget'
  | 'saved-verses'
  | 'terms'
  | 'privacy'
  | 'star-lucide'
  | 'card-outline';

export interface ProfileMenuRouteItem {
  id: string;
  label: string;
  icon: ProfileMenuIconName;
  route: string;
}

export interface ProfileMenuActionItem {
  id: string;
  label: string;
  icon: ProfileMenuIconName;
  type: 'action';
  action: () => void;
}

export type ProfileMenuItem = ProfileMenuRouteItem | ProfileMenuActionItem;

export interface ProfileMenuGroup {
  id: string;
  items: ProfileMenuItem[];
}

export const PROFILE_MENU_GROUPS: ProfileMenuGroup[] = [
  {
    id: 'settings',
    items: [
      {
        id: 'subscription-management',
        label: '구독 관리',
        icon: 'card-outline',
        type: 'action',
        action: openSubscriptionManagement,
      },
      {
        id: 'notification',
        label: '알림',
        route: '/profile/settings/notification',
        icon: 'notification',
      },
      // TODO: MVP에선 미지원 기능
      // { id: 'widget', label: '위젯', route: '/profile/settings/widget', icon: 'widget' },
      { id: 'theme', label: '화면 테마', route: '/profile/settings/theme', icon: 'theme' },
      {
        id: 'saved-verses',
        label: '마음에 새긴 말씀',
        route: '/profile/settings/saved-verses',
        icon: 'saved-verses',
      },
      {
        id: 'feedback',
        label: '서비스 응원하기',
        icon: 'star-lucide',
        type: 'action',
        action: openStoreReview,
      },
    ],
  },
  {
    id: 'legal',
    items: [
      { id: 'terms', label: '이용약관', route: '/profile/legal/terms', icon: 'terms' },
      {
        id: 'privacy',
        label: '개인정보 처리방침',
        route: '/profile/legal/privacy',
        icon: 'privacy',
      },
    ],
  },
];
