import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { useIsPremium } from '@/entities/subscription';
import { useLikedVerses } from '@/entities/verse';
import {
  isLockedVerseCategory,
  useVerseCategoryStore,
  type VerseCategoryFilter,
  verseCategoryQueries,
} from '@/entities/verse-category';
import { PaywallBanner } from '@/features/subscribe';
import { logo } from '@/shared/assets';
import { semantics } from '@/shared/config';
import { formatNumber } from '@/shared/lib/numberFormat';
import { useFloatingAnimation } from '@/shared/lib/useFloatingAnimation';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AppText } from '@/shared/ui/app-text';

import { getVerseCategoryIcon } from '../lib/verseCategoryIcons';
import { VerseCategoryCard } from './VerseCategoryCard';

const LOCAL_CATEGORIES: { filter: VerseCategoryFilter; name: string }[] = [
  { filter: 'all', name: '전체 주제' },
  { filter: 'liked', name: '마음에 새긴 말씀' },
];

export function VerseCategoryList() {
  const { data: categories } = verseCategoryQueries.useVerseCategories();
  const { filter, setFilter } = useVerseCategoryStore();

  const isPremium = useIsPremium();
  const likedVerses = useLikedVerses();
  const likedCount = likedVerses.length;

  const { floatingStyle } = useFloatingAnimation();
  const { paddingTop, paddingBottom } = useScreenLayout();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop, paddingBottom: paddingBottom - 12 }]}
    >
      <View style={[styles.logoContainer]}>
        <Animated.View style={floatingStyle}>
          <Image source={logo} style={styles.logo} contentFit="contain" />
        </Animated.View>
      </View>

      <View style={styles.bannerContainer}>
        <PaywallBanner />
      </View>

      <View style={styles.selectionContainer}>
        {LOCAL_CATEGORIES.map((category) => (
          <View key={category.filter} style={styles.cardWrapper}>
            <VerseCategoryCard
              name={category.name}
              description={
                category.filter === 'liked'
                  ? `${formatNumber({ value: likedCount })}개 말씀 저장됨`
                  : undefined
              }
              isSelected={filter === category.filter}
              icon={getVerseCategoryIcon(category.filter)}
              onPress={() => {
                setFilter(category.filter);
                router.back();
              }}
            />
          </View>
        ))}
      </View>

      <View style={styles.titleContainer}>
        <AppText typography="subtitle1">어떤 말씀을 들려드릴까요?</AppText>
      </View>

      <View style={styles.selectionContainer}>
        {categories.map((category) => {
          const locked = !isPremium && isLockedVerseCategory(category.slug);

          return (
            <View key={category.id} style={styles.cardWrapper}>
              <VerseCategoryCard
                name={category.name}
                isSelected={filter === category.id}
                isLocked={locked}
                icon={getVerseCategoryIcon(category.slug)}
                onPress={() => {
                  if (locked) {
                    router.push('/paywall');
                  } else {
                    setFilter(category.id);
                    router.back();
                  }
                }}
              />
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
  },
  bannerContainer: {
    marginBottom: semantics.spacing.sm,
    marginTop: semantics.spacing.xs,
  },
  titleContainer: {
    marginBottom: semantics.spacing['xs'],
    marginTop: semantics.spacing['2xs'],
  },
  selectionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48.3%',
    marginBottom: semantics.spacing.sm,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logo: {
    width: '53%',
    aspectRatio: 1,
  },
});
