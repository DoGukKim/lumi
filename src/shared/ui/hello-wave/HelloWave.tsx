import { StyleSheet } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';

/**
 * Waving hand animation definition.
 * Uses Keyframe API for type safety and performance.
 */
const wavingAnimation = new Keyframe({
  0: { transform: [{ rotate: '0deg' }] },
  25: { transform: [{ rotate: '25deg' }] },
  50: { transform: [{ rotate: '-10deg' }] },
  75: { transform: [{ rotate: '25deg' }] },
  100: { transform: [{ rotate: '0deg' }] },
})
  .duration(800)
  .delay(200);

export function HelloWave() {
  return (
    <Animated.Text entering={wavingAnimation} style={styles.text}>
      {'\u{1F44B}'}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 28,
    lineHeight: 32,
    marginTop: -6,
  },
});
