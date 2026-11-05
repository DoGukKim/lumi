import type { CustomerInfo } from 'react-native-purchases';

import type { SubscriptionStatus } from '../model/types';

const REVENUECAT_ENTITLEMENT_ID = 'Lumi Pro';

export function toSubscriptionStatus(customerInfo: CustomerInfo): SubscriptionStatus {
  const { active, all } = customerInfo.entitlements;

  if (active[REVENUECAT_ENTITLEMENT_ID]) return 'active';
  // all은 활성·비활성 entitlement를 모두 포함하므로, active에 없고 all에만 있으면 만료
  if (all[REVENUECAT_ENTITLEMENT_ID]) return 'expired';

  return 'none';
}
