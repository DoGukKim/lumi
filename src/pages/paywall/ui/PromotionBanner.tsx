import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { coffee } from '@/shared/assets';
import { semantics } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

export function PromotionBanner() {
  return (
    <View style={[styles.container]}>
      <View style={styles.header}>
        <AppText typography="title2">커피 한 잔 값이면 충분해요</AppText>
      </View>

      <View style={styles.imageContainer}>
        <Image source={coffee} style={styles.image} contentFit="contain" />
      </View>

      <AppText typography="subtitle1" style={styles.description}>
        {`첫 구독 시 6개월 동안 \n매월 4,900원으로 이용할 수 있어요`}
      </AppText>
      <AppText typography="body2" colorToken="secondary" style={styles.subDescription}>
        {`혜택 종료 후 정상가 월 7,000원으로\n 자동 갱신되며 언제든 해지 가능해요.`}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
  header: {
    alignItems: 'center',
    marginBottom: semantics.spacing['xl'],
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: semantics.spacing['2xl'],
  },
  image: {
    width: '55%',
    aspectRatio: 1,
  },
  description: {
    textAlign: 'center',
    marginBottom: semantics.spacing['2xs'],
  },
  subDescription: {
    textAlign: 'center',
  },
});
