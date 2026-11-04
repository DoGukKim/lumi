import type { CustomerInfo } from 'react-native-purchases';

import { REVENUECAT_ENTITLEMENT_ID } from '../model/constants';
import type { SubscriptionStatus } from '../model/types';

export function toSubscriptionStatus(customerInfo: CustomerInfo): SubscriptionStatus {
  return customerInfo.entitlements.active[REVENUECAT_ENTITLEMENT_ID] ? 'active' : 'none';
}
