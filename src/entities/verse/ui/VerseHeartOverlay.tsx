import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import heartAnimation from '@/assets/images/heart.json';
import { Asset } from '@/shared';

interface VerseHeartOverlayProps {
  isVisible: boolean;
  onFinish: () => void;
}

export const VerseHeartOverlay = memo(function VerseHeartOverlay({
  isVisible,
  onFinish,
}: VerseHeartOverlayProps) {
  if (!isVisible) return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="none">
      <View style={styles.animationContainer}>
        <Asset.Lottie
          src={heartAnimation}
          frameShape={{ size: 200, borderRadius: 0 }}
          autoPlay
          loop={false}
          onAnimationFinish={onFinish}
          style={styles.lottie}
          backgroundColor="transparent"
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  overlay: {
    zIndex: 9999,
  },
  animationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    width: 200,
    height: 200,
  },
});
