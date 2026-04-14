import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSemanticColor } from '@/shared/config';
import { AndroidBackButton } from '@/shared/ui';

// const ORANGE_500 = primitives.color.orange[500];

// const STEPS: StepItem[] = [
//   { number: 1, text: 'Long press on your home screen' },
//   { number: 2, text: 'Tap the + button in the top corner' },
//   { number: 3, text: 'Search for "Lumi" and add the widget' },
// ];

export function WidgetSettingsScreen() {
  const colors = useSemanticColor();

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidBackButton />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
