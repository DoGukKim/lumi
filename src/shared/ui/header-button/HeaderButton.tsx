import { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

interface HeaderButtonProps {
  icon: ReactNode;
  onPress: () => void;
}

export function HeaderButton({ icon, onPress }: HeaderButtonProps) {
  return (
    <Pressable onPress={onPress} style={styles.button} hitSlop={10}>
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
