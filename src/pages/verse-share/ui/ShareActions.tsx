import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Asset, primitives, useColorScheme } from '@/shared';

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
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  const bg = isDark ? primitives.color.gray[700] : primitives.color.base.white;
  const iconColor = isDark ? primitives.color.base.white : primitives.color.slate[700];

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onSaveToGallery}
        style={styles.button}
        disabled={isLoading}
        accessibilityLabel="이미지 저장"
        accessibilityRole="button"
      >
        <View style={[styles.buttonIconWrap, { backgroundColor: bg }]}>
          <Asset.Icon
            name="download-outline"
            frameShape={Asset.frameShape.SquareLarge}
            color={iconColor}
            backgroundColor="transparent"
            size={28}
          />
        </View>
        <AppText typography="caption">이미지 저장</AppText>
      </Pressable>

      <Pressable
        onPress={onCopyToClipboard}
        style={styles.button}
        disabled={isLoading}
        accessibilityLabel="텍스트 복사"
        accessibilityRole="button"
      >
        <View style={[styles.buttonIconWrap, { backgroundColor: bg }]}>
          <Asset.Icon
            name="copy-outline"
            frameShape={Asset.frameShape.SquareLarge}
            color={iconColor}
            backgroundColor="transparent"
            size={28}
          />
        </View>
        <AppText typography="caption">텍스트 복사</AppText>
      </Pressable>

      <Pressable
        onPress={onOpenShare}
        style={styles.button}
        disabled={isLoading}
        accessibilityLabel="공유하기"
        accessibilityRole="button"
      >
        <View style={[styles.buttonIconWrap, { backgroundColor: bg }]}>
          <Asset.Icon
            name="share-social-outline"
            frameShape={Asset.frameShape.SquareLarge}
            color={iconColor}
            backgroundColor="transparent"
            size={28}
          />
        </View>
        <AppText typography="caption">공유하기</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    gap: 24,
  },
  button: {
    alignItems: 'center',
    gap: 8,
  },
  buttonIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 54,
    height: 54,
    borderRadius: 9999,
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
  },
});
