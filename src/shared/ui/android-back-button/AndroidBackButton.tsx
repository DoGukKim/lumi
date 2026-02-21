import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { semantics } from '@/shared/config';
import { IS_ANDROID } from '@/shared/hooks';

import { FloatingActionButton } from '../floating-action-button';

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
      : (color: string) => <Ionicons name="close" size={24} color={color} />;

  return (
    <FloatingActionButton
      icon={icon}
      onPress={handlePress}
      size={46}
      positionStyle={{
        position: 'absolute',
        top: insets.top + semantics.safeArea.header.floatingOffset,
        left: 20,
        zIndex: semantics.zIndex.floating,
      }}
    />
  );
}
