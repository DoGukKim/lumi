import { StyleSheet } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';

/**
 * 👋 흔들리는 손 인사를 위한 애니메이션 정의.
 * Keyframe API를 사용하여 타입 안전성을 확보하고 성능을 최적화합니다.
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
      👋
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
