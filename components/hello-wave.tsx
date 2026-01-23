import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

export function HelloWave() {
  return <Animated.Text style={styles.text}>👋</Animated.Text>;
}

const styles = StyleSheet.create({
  text: {
    fontSize: 28,
    lineHeight: 32,
    marginTop: -6,
    animationName: {
      '50%': { transform: [{ rotate: '25deg' }] },
    },
    // @ts-ignore: Reanimated types issue
    animationIterationCount: 4,
    animationDuration: '300ms',
  },
});
