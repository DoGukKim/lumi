import { forwardRef, useImperativeHandle } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { type BottomCTAProps, type BottomCTARef } from './types';
import { useBottomCTA } from './use-bottom-cta';

export const BottomCTA = forwardRef<BottomCTARef, BottomCTAProps>(function BottomCTA(
  { children, topAccessory, bottomAccessory, ...options },
  ref,
) {
  const { animatedStyle, containerStyle, handleLayout, onScroll } = useBottomCTA(options);

  useImperativeHandle(ref, () => ({ onScroll }), [onScroll]);

  return (
    <Animated.View style={[containerStyle, animatedStyle]} onLayout={handleLayout}>
      {topAccessory}
      <View style={styles.content}>{children}</View>
      {bottomAccessory}
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  content: {
    width: '100%',
  },
});
