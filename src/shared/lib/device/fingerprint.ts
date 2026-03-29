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
  if (!vendorId) throw new Error('Vendor ID unavailable');

  const fingerprint = await buildFingerprint(vendorId);
  await SecureStore.setItemAsync(FINGERPRINT_KEY, fingerprint);

  return fingerprint;
}
