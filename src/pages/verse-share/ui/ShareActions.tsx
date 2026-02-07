import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Asset, useSemanticColor } from '@/shared';

interface ShareActionsProps {
  onSaveToGallery: () => void;
  onCopyToClipboard: () => void;
  onOpenShare: () => void;
  isLoading?: boolean;
}

export function ShareActions({
  onSaveToGallery,
  onCopyToClipboard,
  onOpenShare,
  isLoading,
}: ShareActionsProps) {
  const colors = useSemanticColor();

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onSaveToGallery}
        style={styles.button}
        disabled={isLoading}
        accessibilityLabel="이미지 저장"
        accessibilityRole="button"
      >
        <Asset.Icon
          name="download-outline"
          frameShape={Asset.frameShape.SquareLarge}
          color={isLoading ? colors.text.muted : colors.text.primary}
          backgroundColor="transparent"
        />
        <AppText typography="caption" colorToken={isLoading ? 'muted' : 'primary'}>
          이미지 저장
        </AppText>
      </Pressable>

      <Pressable
        onPress={onCopyToClipboard}
        style={styles.button}
        disabled={isLoading}
        accessibilityLabel="텍스트 복사"
        accessibilityRole="button"
      >
        <Asset.Icon
          name="copy-outline"
          frameShape={Asset.frameShape.SquareLarge}
          color={isLoading ? colors.text.muted : colors.text.primary}
          backgroundColor="transparent"
        />
        <AppText typography="caption" colorToken={isLoading ? 'muted' : 'primary'}>
          텍스트 복사
        </AppText>
      </Pressable>

      <Pressable
        onPress={onOpenShare}
        style={styles.button}
        disabled={isLoading}
        accessibilityLabel="공유하기"
        accessibilityRole="button"
      >
        <Asset.Icon
          name="share-social-outline"
          frameShape={Asset.frameShape.SquareLarge}
          color={isLoading ? colors.text.muted : colors.text.primary}
          backgroundColor="transparent"
        />
        <AppText typography="caption" colorToken={isLoading ? 'muted' : 'primary'}>
          공유하기
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 24,
  },
  button: {
    alignItems: 'center',
    gap: 4,
  },
});
