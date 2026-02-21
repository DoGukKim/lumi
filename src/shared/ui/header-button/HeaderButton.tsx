import { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

interface HeaderButtonProps {
  icon: ReactNode;
  onPress: () => void;
}

export function HeaderButton({ icon, onPress }: HeaderButtonProps) {
  return (
    <Pressable onPress={onPress} style={styles.button} hitSlop={HIT_SLOP}>
      {icon}
    </Pressable>
  );
}

const HIT_SLOP = { top: 4, bottom: 4, left: 4, right: 4 };

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
