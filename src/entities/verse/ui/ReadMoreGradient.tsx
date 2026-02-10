import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, useColorScheme } from '@/shared';
import { semantics } from '@/shared/config';

interface ReadMoreGradientProps {
  onPress: () => void;
}

export function ReadMoreGradient({ onPress }: ReadMoreGradientProps) {
  const theme = useColorScheme() ?? 'light';
  const bgColor = semantics.color[theme].bg.base;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['transparent', bgColor, bgColor]}
        locations={[0, 0.114, 1]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.gradient}
      >
        <Pressable onPress={onPress} hitSlop={12} style={styles.pressable}>
          <AppText typography="h4" style={styles.text} allowFontScaling={false}>
            ...더보기
          </AppText>
        </Pressable>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  gradient: {
    paddingLeft: 40,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  pressable: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  text: {
    opacity: 0.6,
  },
});
