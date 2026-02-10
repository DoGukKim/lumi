import * as Clipboard from 'expo-clipboard';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert } from 'react-native';

import { useHaptic } from '@/shared/hooks';
import { Logger } from '@/shared/utils';

import { requestMediaLibraryPermission } from './permissions';

interface UseShareActionsProps {
  verseContent: string;
  verseReference: string;
  captureImage: () => Promise<string | null>;
}

export function useShareActions({
  verseContent,
  verseReference,
  captureImage,
}: UseShareActionsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const haptic = useHaptic();

  const saveToGallery = async () => {
    haptic('light');

    if (isLoading) return;

    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return;

    setIsLoading(true);
    try {
      const imageUri = await captureImage();
      if (!imageUri) return;

      await MediaLibrary.saveToLibraryAsync(imageUri);
      haptic('success');
      Alert.alert('저장 완료', '이미지가 갤러리에 저장되었습니다.');
    } catch (error) {
      Logger.error('Save to gallery failed:', error);
      Alert.alert('오류', '이미지 저장에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async () => {
    haptic('light');

    if (isLoading) return;

    try {
      const text = `"${verseContent}"\n\n- ${verseReference}`;
      await Clipboard.setStringAsync(text);
      haptic('light');
      Alert.alert('복사 완료', '말씀이 클립보드에 복사되었습니다.');
    } catch (error) {
      Logger.error('Copy to clipboard failed:', error);
      Alert.alert('오류', '텍스트 복사에 실패했습니다.');
    }
  };

  const openNativeShare = async () => {
    haptic('light');

    if (isLoading) return;

    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert('오류', '공유 기능을 사용할 수 없습니다.');
      return;
    }

    setIsLoading(true);
    try {
      const imageUri = await captureImage();
      if (!imageUri) return;

      await Sharing.shareAsync(imageUri, {
        mimeType: 'image/jpeg',
        dialogTitle: '말씀 공유',
      });
      haptic('light');
    } catch (error) {
      Logger.error('Native share failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return { saveToGallery, copyToClipboard, openNativeShare, isLoading };
}
