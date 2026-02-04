import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSemanticColor } from '@/shared/hooks';
import { Asset } from '@/shared/ui';

import { styles } from './VerseScreen.styles';

interface VerseScreenHeaderProps {
  onClearLikedVerses: () => void;
}

/**
 * VerseScreen 상단 헤더 버튼들 (Profile, Test, Trash)
 */
export function VerseScreenHeader({ onClearLikedVerses }: VerseScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useSemanticColor();
  const lastNavTimeRef = useRef(0);

  return (
    <>
      {/* Profile Button */}
      <Pressable
        style={[styles.profileButton, { top: insets.top + 10 }]}
        onPress={() => {
          const now = Date.now();
          if (now - lastNavTimeRef.current < 500) return;
          lastNavTimeRef.current = now;
          router.push('/profile');
        }}
        hitSlop={10}
      >
        <Asset.Icon
          name="person-circle-outline"
          frameShape={Asset.frameShape.CircleMedium}
          color={colors.text.primary}
        />
      </Pressable>

      {/* Dev Test Button */}
      {__DEV__ && (
        <Pressable
          style={[styles.testButton, { top: insets.top + 10 }]}
          onPress={() => router.push('/test')}
          hitSlop={10}
        >
          <Asset.Icon
            name="construct-outline"
            frameShape={Asset.frameShape.CircleSmall}
            color={colors.text.muted}
          />
        </Pressable>
      )}

      {/* Temp Batch Delete Button */}
      <Pressable
        style={[styles.trashButton, { top: insets.top + 60 }]}
        onPress={onClearLikedVerses}
        hitSlop={10}
      >
        <Asset.Icon
          name="trash-outline"
          frameShape={Asset.frameShape.CircleSmall}
          color={colors.feedback.error}
        />
      </Pressable>
    </>
  );
}
