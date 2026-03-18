// import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, semantics, useSemanticColor } from '@/shared';

const IMAGE_SIZE = 120;

export function PromotionBanner() {
  const colors = useSemanticColor();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg.surface }]}>
      <AppText typography="titleMedium" style={styles.textCenter}>
        6개월 동안 매월 30% 할인 받아요
      </AppText>
      {/* <Image source={paywallGiftbox} style={styles.image} contentFit="contain" /> */}
      <AppText typography="bodyMedium" style={styles.textCenter}>
        출시 기념으로 첫 구독 시 매월 4,900원으로 이용해요
      </AppText>
      <AppText typography="captionMedium" colorToken="muted" style={styles.textCenter}>
        혜택 종료 후 정상가 월 7,000원으로 자동 갱신되며 언제든 해지 가능해요.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: semantics.spacing.lg,
    borderRadius: semantics.radius.xl,
    padding: semantics.spacing.xl,
    alignItems: 'center',
    gap: semantics.spacing.sm,
  },
  image: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
  },
  textCenter: {
    textAlign: 'center',
  },
});
