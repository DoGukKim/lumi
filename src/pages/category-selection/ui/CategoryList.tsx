import { Image } from 'expo-image';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import {
  categoryQueries,
  type CategorySelection,
  useCategorySettingStore,
} from '@/entities/category';
import { useLikedVerses } from '@/entities/verse';
import { PaywallBanner } from '@/features/subscription';
import {
  AppText,
  formatNumber,
  getCategoryIcon,
  logoV2_300,
  semantics,
  useAppNavigation,
  useFloatingAnimation,
  useScreenLayout,
} from '@/shared';

import { CategoryCard } from './CategoryCard';

const LOCAL_CATEGORIES: { selection: CategorySelection; name: string }[] = [
  { selection: 'all', name: '전체 주제' },
  { selection: 'liked', name: '마음에 새긴 말씀' },
];

export function CategoryList() {
  const { data: categories } = categoryQueries.useCategories();
  const { categorySelection, setCategorySelection } = useCategorySettingStore();
  const navigation = useAppNavigation();

  const likedVerses = useLikedVerses();
  const likedCount = likedVerses.length;

  const { floatingStyle } = useFloatingAnimation();
  const { paddingTop, paddingBottom } = useScreenLayout();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop, paddingBottom }]}
    >
      <View style={[styles.logoContainer]}>
        <Animated.View style={floatingStyle}>
          <Image source={logoV2_300} style={styles.logo} contentFit="contain" />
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
                  ? `${formatNumber(likedCount)}개 말씀 저장됨`
                  : undefined
              }
              isSelected={categorySelection === category.selection}
              icon={getCategoryIcon(category.selection)}
              onPress={() => {
                setCategorySelection(category.selection);
                navigation.back();
              }}
            />
          </View>
        ))}
      </View>

      <View style={styles.titleContainer}>
        <AppText typography="h4">어떤 말씀을 들려드릴까요?</AppText>
      </View>

      <View style={styles.selectionContainer}>
        {categories.map((category) => (
          <View key={category.id} style={styles.cardWrapper}>
            <CategoryCard
              name={category.name}
              isSelected={categorySelection === category.id}
              icon={getCategoryIcon(category.slug)}
              onPress={() => {
                setCategorySelection(category.id);
                navigation.back();
              }}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  titleContainer: {
    marginTop: semantics.spacing['sm'],
    marginBottom: semantics.spacing['sm'],
  },
  selectionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: '48.5%',
    marginBottom: 10,
  },
  logoContainer: {
    width: '100%',
    alignItems: 'center',
  },
  logo: {
    width: '50%',
    maxWidth: 110,
    aspectRatio: 1,
  },
  bannerContainer: {
    marginBottom: semantics.spacing.sm,
  },
});
