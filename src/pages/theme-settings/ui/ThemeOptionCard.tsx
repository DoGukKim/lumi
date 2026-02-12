import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { primitives, semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

const RADIO_OUTER = 24;
const RADIO_INNER = 14;
const BLAZE_500 = primitives.color.blaze[500];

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
          borderColor: isSelected ? BLAZE_500 : 'transparent',
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <AppText typography="body1">{label}</AppText>

      <View
        style={[
          styles.radioOuter,
          {
            borderColor: isSelected ? BLAZE_500 : colors.text.muted,
          },
        ]}
      >
        {isSelected && <View style={styles.radioInner} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderRadius: semantics.radius['round'],
    borderWidth: 2,
  },
  radioOuter: {
    width: RADIO_OUTER,
    height: RADIO_OUTER,
    borderRadius: RADIO_OUTER / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: RADIO_INNER,
    height: RADIO_INNER,
    borderRadius: RADIO_INNER / 2,
    backgroundColor: BLAZE_500,
  },
});
