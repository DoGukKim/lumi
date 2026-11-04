import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const FINGERPRINT_KEY = 'lumi_device_fingerprint';

// 앱 실행 동안 1회 획득해 공유하는 모듈 스코프 캐시 (영속 저장은 SecureStore).
let memoizedFingerprintPromise: Promise<string> | null = null;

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

function readStoredFingerprint(): Promise<string | null> {
  return SecureStore.getItemAsync(FINGERPRINT_KEY);
}

async function createAndStoreFingerprint(): Promise<string> {
  const vendorId = await getVendorId();

  if (vendorId) {
    const vendorFingerprint = await buildFingerprint(vendorId);
    try {
      await SecureStore.setItemAsync(FINGERPRINT_KEY, vendorFingerprint);
    } catch {}
    return vendorFingerprint;
  }

  // Vendor ID 없음 → 랜덤 UUID 폴백. 미영속 랜덤 값은 요청마다 새 무료 쿼터가 되므로
  const randomFingerprint = Crypto.randomUUID();
  await SecureStore.setItemAsync(FINGERPRINT_KEY, randomFingerprint);
  return randomFingerprint;
}

async function readOrCreateFingerprint(): Promise<string> {
  const storedFingerprint = await readStoredFingerprint();
  if (storedFingerprint) return storedFingerprint;

  return createAndStoreFingerprint();
}

export function getDeviceFingerprint(): Promise<string> {
  if (!memoizedFingerprintPromise) {
    memoizedFingerprintPromise = readOrCreateFingerprint().catch((error: unknown) => {
      memoizedFingerprintPromise = null;
      throw error;
    });
  }

  return memoizedFingerprintPromise;
}
