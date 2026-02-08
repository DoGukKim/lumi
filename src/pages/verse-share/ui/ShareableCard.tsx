import React, { type RefObject } from 'react';
import { Image, StyleSheet, View } from 'react-native';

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
          typography="h2"
          style={styles.verseText}
          numberOfLines={15}
          ellipsizeMode="tail"
          lineBreakStrategyIOS="hangul-word"
        >
          {verse.content}
        </AppText>
        <AppText typography="h3" style={styles.reference}>
          - {verse.reference} -
        </AppText>
      </View>

      <Image
        source={require('@/assets/images/logo-v2-200.png')}
        style={styles.brandImage}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    aspectRatio: 9 / 16,
    width: '100%',
    borderRadius: 16,
    padding: 48,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  verseText: {
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 1,
  },
  reference: {
    textAlign: 'center',
  },
  brandImage: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 120,
    height: 120,
    opacity: 0.2,
  },
});
