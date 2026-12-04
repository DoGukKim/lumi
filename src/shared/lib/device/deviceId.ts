import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const DEVICE_ID_KEY = 'lumi_device_id';

// minSdk 24: Android 7.x에서는 ANDROID_ID가 모든 앱에 같은 값이므로 앱 고유 문자열을 섞어 해시한다
const ANDROID_ID_SALT = 'com.oneforall.lumi:device-id';

// 앱 실행 동안 1회 획득해 공유하는 모듈 스코프 캐시
let memoizedDeviceIdPromise: Promise<string> | null = null;

// Android: 같은 서명키로 재설치하면 OS가 같은 ANDROID_ID를 돌려주므로 저장 없이도 같은 ID가 나온다
function deriveAndroidDeviceId(androidId: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${ANDROID_ID_SALT}:${androidId}`,
  );
}

// iOS: Keychain(SecureStore) 항목은 앱 삭제 후에도 남아 재설치 후에도 같은 UUID가 유지된다
async function readOrCreateStoredDeviceId(): Promise<string> {
  const storedDeviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);
  if (storedDeviceId) return storedDeviceId;

  // 저장되지 않은 랜덤 값은 요청마다 새 무료 쿼터가 되므로 저장 실패는 그대로 던진다
  const deviceId = Crypto.randomUUID();
  await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId);
  return deviceId;
}

async function resolveDeviceId(): Promise<string> {
  const androidId = Platform.OS === 'android' ? Application.getAndroidId() : null;
  if (androidId) return deriveAndroidDeviceId(androidId);

  return readOrCreateStoredDeviceId();
}

/**
 * 무료 채팅 쿼터를 집계하는 앱 범위 기기 ID. 재설치 후에도 유지된다.
 * 기기 속성(제조사·모델 등)을 섞지 않는다 — 기기 신호를 조합한 고유 식별(핑거프린팅)은 Apple 약관상 금지
 */
export function getDeviceId(): Promise<string> {
  if (!memoizedDeviceIdPromise) {
    memoizedDeviceIdPromise = resolveDeviceId().catch((error: unknown) => {
      memoizedDeviceIdPromise = null;
      throw error;
    });
  }

  return memoizedDeviceIdPromise;
}
