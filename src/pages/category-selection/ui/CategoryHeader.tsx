import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { primitives } from '@/shared/config';
import { useColorScheme } from '@/shared/hooks';
import { Asset } from '@/shared/ui/asset';

interface CategoryHeaderProps {
  variant?: 'default' | 'android';
}

export function CategoryHeader({ variant = 'default' }: CategoryHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useColorScheme() ?? 'light';

  if (variant === 'android') {
    return (
      <View style={[styles.androidContainer, { paddingTop: insets.top, height: 56 + insets.top }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.backButton}>
          <Asset.Icon
            name="arrow-back"
            size={24}
            color={primitives.color.base.black}
            frameShape={Asset.frameShape.CircleSmall} // 24px frame
            backgroundColor="transparent"
          />
        </Pressable>
      </View>
    );
  }

  // Theme-aware close icon color
  const closeIconColor =
    theme === 'dark' ? primitives.color.gray[400] : primitives.color.slate[700];

  // Theme-aware background color
  const closeBackgroundColor =
    theme === 'dark' ? primitives.color.base.black : primitives.color.base.white;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable onPress={() => router.back()} hitSlop={10} style={styles.closeButton}>
        <Asset.Icon
          name="close"
          size={27}
          color={closeIconColor}
          frameShape={Asset.frameShape.CircleMedium}
          backgroundColor={closeBackgroundColor}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  androidContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: primitives.color.base.white,
    // Android elevation for shadow
    elevation: 4,
  },
  backButton: {
    marginRight: 32,
  },
  title: {
    fontSize: 20, // Adjust to match native if needed
    fontWeight: '500',
  },
  closeButton: {
    marginLeft: -4, // Adjusted margin for larger button
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
});
