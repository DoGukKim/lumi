import { Image } from 'expo-image';
import React, { type RefObject } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { AppText, useSemanticColor } from '@/shared';

interface ShareableCardProps {
  viewRef: RefObject<View | null>;
  verse: {
    content: string;
    reference: string;
  };
}

export function ShareableCard({ viewRef, verse }: ShareableCardProps) {
  const colors = useSemanticColor();

  return (
    <View
      ref={viewRef}
      style={[styles.card, { backgroundColor: colors.bg.surface }]}
      collapsable={false}
    >
      <View style={styles.content}>
        <AppText
          style={{ letterSpacing: Platform.OS === 'ios' ? 0.5 : 0, textAlign: 'center' }}
          typography="h3"
          lineBreakStrategyIOS="hangul-word"
          allowFontScaling={false}
        >
          {verse.content}
        </AppText>
        <AppText
          typography={Platform.OS === 'ios' ? 'bodyBold' : 'h4'}
          allowFontScaling={false}
          style={styles.reference}
        >
          - {verse.reference} -
        </AppText>
      </View>

      <Image
        source={require('@/assets/images/logo-v2-200.png')}
        contentFit="contain"
        style={styles.brandImage}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    paddingTop: 30,
    paddingBottom: '33%',
    paddingHorizontal: 30,
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.03)',
  },
  content: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  reference: {
    marginTop: 8,
    opacity: 0.7,
  },
  brandImage: {
    position: 'absolute',
    bottom: 20,
    right: 0,
    width: '42%',
    aspectRatio: 1,
    maxWidth: 150,
  },
});
