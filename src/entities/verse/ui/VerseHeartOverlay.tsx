import React, { memo, useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import heartAnimation from '@/assets/images/heart.json';
import { Asset } from '@/shared';
import { semantics } from '@/shared/config';

interface VerseHeartOverlayProps {
  isVisible: boolean;
  onFinish: () => void;
}

/**
 * 하트 오버레이 컴포넌트
 *
 * `key` prop을 카운터로 사용하여 매 애니메이션마다 Lottie 인스턴스를 새로 마운트합니다.
 * 이는 Android에서 `ref.play()`/`ref.reset()`이 안정적으로 동작하지 않는 문제를 회피합니다.
 *
 * `onAnimationFinish`의 `isCancelled` 파라미터와 `isVisibleRef` 가드를 통해
 * 조기 발동을 방지합니다.
 */
export const VerseHeartOverlay = memo(function VerseHeartOverlay({
  isVisible,
  onFinish,
}: VerseHeartOverlayProps) {
  const [animationKey, setAnimationKey] = useState(0);
  const isVisibleRef = useRef(false);
  isVisibleRef.current = isVisible;

  const handleAnimationFinish = useCallback(
    (isCancelled: boolean) => {
      if (!isCancelled && isVisibleRef.current) {
        setAnimationKey((prev) => prev + 1);
        onFinish();
      }
    },
    [onFinish],
  );

  if (!isVisible) return null;

  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="none">
      <View style={styles.animationContainer}>
        <Asset.Lottie
          key={animationKey}
          src={heartAnimation}
          frameShape={{ size: 200, borderRadius: 0 }}
          autoPlay
          loop={false}
          onAnimationFinish={handleAnimationFinish}
          style={styles.lottie}
          backgroundColor="transparent"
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
