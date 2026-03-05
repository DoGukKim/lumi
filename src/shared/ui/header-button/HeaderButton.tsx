import { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { HIT_SLOP_MD } from '../../config/tokens/interactions';

interface HeaderButtonProps {
  icon: ReactNode;
  onPress: () => void;
}

export function HeaderButton({ icon, onPress }: HeaderButtonProps) {
  return (
    <Pressable onPress={onPress} style={styles.button} hitSlop={HIT_SLOP_MD}>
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
