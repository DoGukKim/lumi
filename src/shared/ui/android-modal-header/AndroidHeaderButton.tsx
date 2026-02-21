import { type ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

interface AndroidHeaderButtonProps {
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel?: string;
}

export function AndroidHeaderButton({
  icon,
  onPress,
  accessibilityLabel,
}: AndroidHeaderButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.button}
      hitSlop={10}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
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
});
