import * as Application from 'expo-application';
import * as Crypto from 'expo-crypto';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const FINGERPRINT_KEY = 'lume_device_fingerprint';

async function getVendorId(): Promise<string> {
  if (Platform.OS === 'ios') {
    return (await Application.getIosIdForVendorAsync()) ?? '';
  }
  if (Platform.OS === 'android') {
    return Application.getAndroidId() ?? '';
  }
  return '';
}

async function buildFingerprint(): Promise<string> {
  const vendorId = await getVendorId();
  const components = [
    vendorId,
    Device.brand ?? '',
    Device.modelName ?? '',
    Device.osName ?? '',
    Device.osVersion ?? '',
    String(Device.deviceYearClass ?? ''),
    Platform.OS,
  ];

  const raw = components.join('|');
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, raw);
}

export async function getDeviceFingerprint(): Promise<string> {
  // Try to retrieve cached fingerprint from SecureStore
  const cached = await SecureStore.getItemAsync(FINGERPRINT_KEY);
  if (cached) return cached;

  // Generate new fingerprint
  const fingerprint = await buildFingerprint();

  // Persist in SecureStore (survives app reinstall on iOS via Keychain)
  await SecureStore.setItemAsync(FINGERPRINT_KEY, fingerprint);

  return fingerprint;
}
