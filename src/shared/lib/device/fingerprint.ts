import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const FINGERPRINT_KEY = 'lumi_device_fingerprint';

async function getVendorId(): Promise<string> {
  if (Platform.OS === 'ios') {
    return (await Application.getIosIdForVendorAsync()) ?? '';
  }

  if (Platform.OS === 'android') {
    return Application.getAndroidId() ?? '';
  }

  return '';
}

async function buildFingerprint(vendorId: string): Promise<string> {
  const components = [
    vendorId,
    Device.brand ?? '',
    Device.modelName ?? '',
    String(Device.deviceYearClass ?? ''),
    Platform.OS,
  ];

  const raw = components.join('|');
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
}

export async function getDeviceFingerprint(): Promise<string> {
  const cached = await SecureStore.getItemAsync(FINGERPRINT_KEY);
  if (cached) return cached;

  const vendorId = await getVendorId();

  if (vendorId) {
    const fingerprint = await buildFingerprint(vendorId);
    try {
      await SecureStore.setItemAsync(FINGERPRINT_KEY, fingerprint);
    } catch {
      // 결정적 값(동일 기기 → 동일 해시)이므로 영속화에 실패해도 반환 허용
    }
    return fingerprint;
  }

  // Vendor ID 없음 → 랜덤 UUID 폴백. 미영속 랜덤 값은 요청마다 새 무료 쿼터가 되므로
  // (어뷰즈 벡터) 영속화 실패 시에는 throw를 유지한다
  const fallback = Crypto.randomUUID();
  await SecureStore.setItemAsync(FINGERPRINT_KEY, fallback);
  return fallback;
}
