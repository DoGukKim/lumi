import React from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';

import { HIT_SLOP_MD } from '../../config/tokens/interactions';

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
  const colors = useSemanticColor();

  return (
    <View style={[positionStyle, style]}>
      <Pressable
        onPress={onPress}
        hitSlop={HIT_SLOP_MD}
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <View
          style={[
            styles.circle,
            {
              width: size,
              height: size,
              borderRadius: semantics.radius.round,
              backgroundColor: colors.bg.surface,
            },
          ]}
        >
          {icon(colors.text.primary)}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: semantics.shadow.floating,
  },
});
