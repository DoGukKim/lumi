import * as MediaLibrary from 'expo-media-library';
import { Alert, Linking } from 'react-native';

export async function requestMediaLibraryPermission(): Promise<boolean> {
  const { status } = await MediaLibrary.requestPermissionsAsync();

  if (status === 'granted') {
    return true;
  }

  Alert.alert('권한 필요', '이미지를 저장하려면 사진 접근 권한이 필요합니다.', [
    { text: '취소', style: 'cancel' },
    { text: '설정 열기', onPress: () => Linking.openSettings() },
  ]);

  return false;
}
