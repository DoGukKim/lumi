import LottieView from 'lottie-react-native';
import React, { memo, useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import heartAnimation from '@/assets/images/heart.json';
import { semantics } from '@/shared';

interface VerseHeartOverlayProps {
  isVisible: boolean;
  onFinish: () => void;
}

export const VerseHeartOverlay = memo(function VerseHeartOverlay({
  isVisible,
  onFinish,
}: VerseHeartOverlayProps) {
  const isVisibleRef = useRef(false);
  isVisibleRef.current = isVisible;

  const handleAnimationFinish = useCallback(
    (isCancelled: boolean) => {
      if (!isCancelled && isVisibleRef.current) {
        onFinish();
      }
    },
    [onFinish],
  );

  if (!isVisible) return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="none">
      <View style={styles.animationContainer}>
        <LottieView
          source={heartAnimation}
          autoPlay
          loop={false}
          onAnimationFinish={handleAnimationFinish}
          style={styles.lottie}
          resizeMode="contain"
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  overlay: {
    zIndex: semantics.zIndex.system,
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
