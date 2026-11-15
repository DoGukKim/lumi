import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { components, PRESSED_OPACITY, semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui';

const RADIO_OUTER = 24;
const RADIO_INNER = 14;

interface ThemeOptionCardProps {
  label: string;
  isSelected: boolean;
  onPress: () => void;
}

export function ThemeOptionCard({ label, isSelected, onPress }: ThemeOptionCardProps) {
  const colors = useSemanticColor();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.bg.surface,
          borderColor: isSelected ? colors.primary.main : 'transparent',
          opacity: pressed ? PRESSED_OPACITY : 1,
        },
      ]}
    >
      <AppText typography="body1">{label}</AppText>

      <View
        style={[
          styles.radioOuter,
          {
            borderColor: isSelected ? colors.primary.main : colors.text.muted,
          },
        ]}
      >
        {isSelected && (
          <View style={[styles.radioInner, { backgroundColor: colors.primary.main }]} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: components.screen.paddingHorizontal,
    paddingVertical: 18,
    borderRadius: semantics.radius['round'],
    borderWidth: 2,
  },
  radioOuter: {
    width: RADIO_OUTER,
    height: RADIO_OUTER,
    borderRadius: semantics.radius.round,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: RADIO_INNER,
    height: RADIO_INNER,
    borderRadius: semantics.radius.round,
  },
});
