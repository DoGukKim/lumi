import { useHeaderHeight } from '@react-navigation/elements';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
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
import { useLikedVerses } from '@/entities/verse';
import { AppText, formatNumber, getCategoryIcon, logoV2_300, semantics } from '@/shared';

const LOCAL_CATEGORIES: { selection: CategorySelection; name: string }[] = [
  { selection: 'all', name: '전체 주제' },
  { selection: 'liked', name: '마음에 새긴 말씀' },
];

export function CategoryList() {
  const { data: categories } = categoryQueries.useCategories();
  const { categorySelection, setCategorySelection } = useCategorySettingStore();

  const likedVerses = useLikedVerses();
  const likedCount = likedVerses.length;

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

  const isAndroid = Platform.OS === 'android';
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const paddingTop = headerHeight > 0 ? headerHeight - 10 : insets.top + 70;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingTop, paddingBottom: isAndroid ? insets.bottom + 40 : insets.bottom },
      ]}
    >
      <View style={[styles.logoContainer, { marginTop: semantics.spacing['sm'] }]}>
        <Animated.View style={floatingStyle}>
          <Image source={logoV2_300} style={styles.logo} contentFit="contain" />
        </Animated.View>
      </View>

      {/* TODO: 주에 얼만큼 들어왔는지 표시하는 ui 또는 배너 영역*/}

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
    width: '48%',
    maxWidth: 110,
    aspectRatio: 1,
  },
});
