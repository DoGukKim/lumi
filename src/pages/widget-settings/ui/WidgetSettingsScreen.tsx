import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useSemanticColor } from '@/shared/config';
import { AndroidBackButton } from '@/shared/ui/android-back-button';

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
