import { router } from 'expo-router';
import { ChevronLeft, X } from 'lucide-react-native';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '../../config';
import { IS_ANDROID } from '../../lib/device';
import { FloatingActionButton } from '../floating-action-button';

const FLOATING_OFFSET = 16;

interface AndroidBackButtonProps {
  variant?: 'back' | 'close';
  onPress?: () => void;
}

export function AndroidBackButton({ variant = 'back', onPress }: AndroidBackButtonProps) {
  const insets = useSafeAreaInsets();

  if (!IS_ANDROID) return null;

  const handlePress = onPress ?? (() => router.back());

  const icon =
    variant === 'back'
      ? (color: string) => <ChevronLeft size={24} color={color} />
      : (color: string) => <X size={24} color={color} />;

  return (
    <FloatingActionButton
      icon={icon}
      onPress={handlePress}
      size={46}
      positionStyle={{
        position: 'absolute',
        top: insets.top + FLOATING_OFFSET,
        left: semantics.spacing.lg,
        zIndex: semantics.zIndex.floating,
      }}
    />
  );
}
