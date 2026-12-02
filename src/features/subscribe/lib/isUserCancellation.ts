import { PURCHASES_ERROR_CODE } from 'react-native-purchases';

/** RevenueCat 결제 시트에서 사용자가 직접 취소한 경우인지 판별한다 */
export function isUserCancellation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR
  );
}
