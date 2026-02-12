import { useHeaderHeight } from '@react-navigation/elements';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { primitives, semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText, FloatingActionButton } from '@/shared/ui';

import { PhoneFrame } from './PhoneFrame';
import { WidgetCard } from './WidgetCard';

const BLAZE_500 = primitives.color.blaze[500];

/**
 * Step description data — text slots to be filled in later.
 * Each item holds a number and placeholder text.
 */
interface StepItem {
  number: number;
  text: string;
}

const STEPS: StepItem[] = [
  { number: 1, text: 'Long press on your home screen' },
  { number: 2, text: 'Tap the + button in the top corner' },
  { number: 3, text: 'Search for "Lume" and add the widget' },
];

export function WidgetSettingsScreen() {
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const isAndroid = Platform.OS === 'android';

  const paddingTop = headerHeight > 0 ? headerHeight + 10 : insets.top + 80;

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      {isAndroid && (
        <FloatingActionButton
          icon={(color) => <ChevronLeft size={24} color={color} />}
          onPress={() => router.back()}
          size={46}
          positionStyle={{
            position: 'absolute',
            top: insets.top + 20,
            left: 20,
            zIndex: 10,
          }}
        />
      )}

      <View style={[styles.phoneSection, { paddingTop }]}>
        <PhoneFrame>
          <WidgetCard>
            <AppText typography="label" style={{ color: '#fff' }}>
              너는 나의 빛이라
            </AppText>
          </WidgetCard>
        </PhoneFrame>
      </View>

      <View style={[styles.contentSection, { paddingBottom: insets.bottom + 20 }]}>
        <LinearGradient
          colors={[`${colors.bg.base}00`, colors.bg.base]}
          locations={[0, 0.15]}
          style={styles.gradientBackground}
        />
        <AppText typography="h4">홈 위젯 추가하기</AppText>

        <View style={styles.stepList}>
          {STEPS.map((step) => (
            <View key={step.number} style={styles.stepRow}>
              <AppText typography="body1" style={[styles.stepNumber, { color: BLAZE_500 }]}>
                {step.number}.
              </AppText>
              <AppText typography="body2" style={styles.stepText}>
                {step.text}
              </AppText>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  phoneSection: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  contentSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    height: '50%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
  },
  stepList: {
    width: '100%',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: semantics.spacing.sm,
  },
  stepNumber: {
    fontWeight: '600',
    width: 24,
  },
  stepText: {
    flex: 1,
  },
  gradientBackground: {
    position: 'absolute',
    top: -80,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
