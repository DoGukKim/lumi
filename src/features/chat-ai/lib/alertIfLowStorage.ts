import { Alert } from 'react-native';

import { checkLowStorage } from '@/shared/lib/device';

/**
 * 저장 공간이 부족하면 질문을 보낼 수 없다고 알린다.
 * @returns 저장 공간 부족 여부 — true면 질문을 보내지 않는다
 */
export function alertIfLowStorage(): boolean {
  if (!checkLowStorage()) return false;

  Alert.alert(
    '저장 공간 부족',
    '기기의 저장 공간이 부족해 질문을 보낼 수 없어요. 저장 공간을 확보한 후 다시 시도해 주세요.',
    [{ text: '확인' }],
  );
  return true;
}
