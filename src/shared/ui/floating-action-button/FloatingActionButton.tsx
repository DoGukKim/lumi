import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { primitives } from '@/shared/config';
import { useColorScheme, useHaptic } from '@/shared/hooks';

interface FloatingActionButtonProps {
  icon: (color: string) => React.ReactNode;
  onPress: () => void;
  positionStyle: StyleProp<ViewStyle>;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function FloatingActionButton({
  icon,
  onPress,
  positionStyle,
  size = 56,
  style,
}: FloatingActionButtonProps) {
  const haptic = useHaptic();
  const theme = useColorScheme();
  const isDark = theme === 'dark';

  const bg = isDark ? primitives.color.gray[700] : primitives.color.base.white;
  const iconColor = isDark ? primitives.color.base.white : primitives.color.slate[700];

  return (
    <View style={[positionStyle, style]}>
      <Pressable
        onPress={() => {
          haptic('light');
          onPress();
        }}
        hitSlop={10}
      >
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: primitives.radius.circle,
              backgroundColor: bg,
            },
          ]}
        >
          {icon(iconColor)}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.1)',
  },
});
