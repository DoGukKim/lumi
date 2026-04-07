import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import {
  categoryQueries,
  type CategorySelection,
  isLockedCategory,
  useCategorySettingStore,
} from '@/entities/category';
import { useSubscriptionStore } from '@/entities/subscription';
import { useLikedVerses } from '@/entities/verse';
import { PaywallBanner } from '@/features/subscription';
import {
  AppText,
  components,
  formatNumber,
  logo,
  semantics,
  useFloatingAnimation,
  useScreenLayout,
} from '@/shared';

import { getCategoryIcon } from '../lib';
import { CategoryCard } from './CategoryCard';

const LOCAL_CATEGORIES: { selection: CategorySelection; name: string }[] = [
  { selection: 'all', name: '전체 주제' },
  { selection: 'liked', name: '마음에 새긴 말씀' },
];

export function CategoryList() {
  const { data: categories } = categoryQueries.useCategories();
  const { categorySelection, setCategorySelection } = useCategorySettingStore();

  const isPremium = useSubscriptionStore((s) => s.status === 'active');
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
          <View key={category.selection} style={styles.cardWrapper}>
            <CategoryCard
              name={category.name}
              description={
                category.selection === 'liked'
                  ? `${formatNumber({ value: likedCount })}개 말씀 저장됨`
                  : undefined
              }
              isSelected={categorySelection === category.selection}
              icon={getCategoryIcon(category.selection)}
              onPress={() => {
                setCategorySelection(category.selection);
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
          const locked = !isPremium && isLockedCategory(category.slug);

          return (
            <View key={category.id} style={styles.cardWrapper}>
              <CategoryCard
                name={category.name}
                isSelected={categorySelection === category.id}
                isLocked={locked}
                icon={getCategoryIcon(category.slug)}
                onPress={() => {
                  if (locked) {
                    router.push('/paywall');
                  } else {
                    setCategorySelection(category.id);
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
    paddingHorizontal: components.screen.paddingHorizontal,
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
