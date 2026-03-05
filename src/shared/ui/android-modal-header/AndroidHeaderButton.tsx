import { type ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { DISABLED_OPACITY, HIT_SLOP_MD } from '../../config/tokens/interactions';

interface AndroidHeaderButtonProps {
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
}

export function AndroidHeaderButton({
  icon,
  onPress,
  accessibilityLabel,
  disabled,
}: AndroidHeaderButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
      hitSlop={HIT_SLOP_MD}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      disabled={disabled}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
