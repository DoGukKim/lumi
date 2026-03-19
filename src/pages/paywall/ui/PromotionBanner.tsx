import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, coffee, semantics } from '@/shared';

export function PromotionBanner() {
  return (
    <View style={[styles.container]}>
      <View style={styles.header}>
        <AppText typography="headlineMedium">커피 한 잔 값으로 이용해요</AppText>
      </View>

      <View style={styles.imageContainer}>
        <Image source={coffee} style={styles.image} contentFit="contain" />
      </View>

      <AppText typography="bodyLarge" style={styles.textCenter}>
        {`지금 구독하면 6개월 동안 \n매월 4,900원으로 이용할 수 있어요`}
      </AppText>
      <AppText typography="labelLarge" colorToken="secondary" style={styles.textCenter}>
        {`혜택 종료 후 정상가 월 7,000원으로\n 자동 갱신되며 언제든 해지 가능해요.`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  header: {
    alignItems: 'center',
    marginBottom: semantics.spacing.sm,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: semantics.spacing.md,
  },
  image: {
    width: '55%',
    aspectRatio: 1,
  },
  textCenter: {
    textAlign: 'center',
  },
});
