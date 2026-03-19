import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText, PRESS_SCALE, semantics, useSemanticColor } from '@/shared';

import { useSubscription } from '../lib';

export function PaywallBanner() {
  const colors = useSemanticColor();
  const { isPremium } = useSubscription();
  const scale = useSharedValue(1);

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(PRESS_SCALE, { duration: 100 });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withTiming(1, { duration: 100 });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (isPremium) return null;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        style={[
          styles.container,
          { backgroundColor: colors.primary.main, boxShadow: colors.shadow.card },
        ]}
        onPress={() => router.push('/paywall')}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel="프리미엄 구독 배너"
      >
        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <AppText
              typography="titleMedium"
              style={{ color: colors.primary.onPrimary, fontWeight: 'bold' }}
            >
              루미 프리미엄 시작하기
            </AppText>
            <Ionicons
              name="sparkles"
              size={18}
              color={colors.primary.onPrimary}
              style={styles.icon}
            />
          </View>

          <AppText typography="bodyMedium" style={{ color: colors.primary.onPrimary }}>
            내 삶을 바꾸는 묵상 습관을 만들어요
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.primary.onPrimary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: semantics.radius['xl'],
    paddingHorizontal: semantics.spacing.lg,
    paddingVertical: semantics.spacing.md,
  },
  textContainer: {
    flex: 1,
    gap: semantics.spacing['3xs'],
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing['2xs'],
  },
  icon: {
    marginLeft: semantics.spacing['3xs'],
    marginTop: 1,
  },
});
