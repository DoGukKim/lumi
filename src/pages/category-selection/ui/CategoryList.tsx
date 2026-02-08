import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CategoryCard,
  categoryQueries,
  type CategorySelection,
  useCategorySettingStore,
} from '@/entities/category';
import { useLikedVerses, verseQueries } from '@/entities/verse';
import {
  AppText,
  formatNumber,
  getCategoryIcon,
  logoV2_300,
  semantics,
  useSemanticColor,
} from '@/shared';

const LOCAL_CATEGORIES: { selection: CategorySelection; name: string }[] = [
  { selection: 'all', name: '전체 주제' },
  { selection: 'liked', name: '마음에 새긴 말씀' },
];

interface CategoryListProps {
  contentContainerStyle?: ViewStyle;
}

export function CategoryList({ contentContainerStyle }: CategoryListProps) {
  const { data: categories } = categoryQueries.useCategories();
  const { categorySelection, setCategorySelection } = useCategorySettingStore();

  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();
  const queryClient = useQueryClient();
  const likedVerses = useLikedVerses();
  const likedCount = likedVerses.length;

  // 둥실둥실 떠다니는 애니메이션
  const floatY = useSharedValue(0);
  useEffect(() => {
    floatY.value = withRepeat(
      withTiming(-7, {
        duration: 1300,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true,
    );
  }, [floatY]);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        {
          paddingBottom: insets.bottom + semantics.spacing['lg'],
          backgroundColor: colors.bg.base,
        },
        contentContainerStyle,
      ]}
    >
      <View style={[styles.logoContainer, { marginTop: semantics.spacing['sm'] }]}>
        <Animated.View style={floatingStyle}>
          <Image source={logoV2_300} style={styles.logo} contentFit="contain" />
        </Animated.View>
      </View>

      {/* TODO: 주에 얼만큼 들어왔는지 표시하는 ui */}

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
              if (category.selection !== 'liked') {
                const categoryId = category.selection === 'all' ? null : category.selection;
                verseQueries.prefetchCategoryVerses(queryClient, categoryId);
              }
              setCategorySelection(category.selection);
              router.back();
            }}
          />
        </View>
      ))}

      <View style={{ marginTop: semantics.spacing['sm'] }}>
        <AppText typography="h4" allowFontScaling={false}>
          어떤 말씀을 들려드릴까요?
        </AppText>
      </View>
      {categories.map((category) => (
        <View key={category.id} style={styles.cardWrapper}>
          <CategoryCard
            name={category.name}
            isSelected={categorySelection === category.id}
            icon={getCategoryIcon(category.slug)}
            onPress={() => {
              verseQueries.prefetchCategoryVerses(queryClient, category.id);
              setCategorySelection(category.id);
              router.back();
            }}
          />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  cardWrapper: {
    width: '48%',
  },
  logoContainer: {
    width: '100%',
    alignItems: 'center',
  },
  logo: {
    width: '55%',
    maxWidth: 220,
    aspectRatio: 1,
  },
});
