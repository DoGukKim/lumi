import { useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { Logger } from '@/shared/utils';

export function useShareImageCapture() {
  const viewRef = useRef<View>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const captureImage = async (): Promise<string | null> => {
    if (!viewRef.current) return null;

    setIsCapturing(true);
    try {
      const uri = await captureRef(viewRef.current, {
        format: 'jpg',
        quality: 0.9,
        result: 'tmpfile',
      });
      return uri;
    } catch (error) {
      Logger.error('Capture failed:', error);
      Alert.alert('오류', '이미지 캡처에 실패했습니다. 다시 시도해주세요.');
      return null;
    } finally {
      setIsCapturing(false);
    }
  };

  return { viewRef, captureImage, isCapturing };
}
