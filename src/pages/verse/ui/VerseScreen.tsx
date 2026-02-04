import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyVerseList, VerseCard } from '@/entities/verse';
import { useSemanticColor } from '@/shared/hooks';
import { Asset } from '@/shared/ui';

import { useVerseData } from '../model';
import { CategoryBottomSheet } from './CategoryBottomSheet';
import { VerseLoadingView } from './VerseLoadingView';
import { styles } from './VerseScreen.styles';
import { VerseScreenHeader } from './VerseScreenHeader';

export function VerseScreen() {
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  const {
    // Data
    categories,
    verses,
    likedVerses,
    currentVerse,
    formattedReference,
    categorySelection,
    // Loading states
    isInitialLoading,
    isApiFetching,
    // Bottom sheet state
    isBottomSheetOpen,
    setIsBottomSheetOpen,
    // Gesture
    gesture,
    animatedStyle,
    // Selection state helpers
    isAllSelected,
    isLikedSelected,
    isCategorySelected,
    // Handlers
    handleAllCategorySelect,
    handleLikedCategorySelect,
    handleCategorySelect,
    clearLikedVerses,
  } = useVerseData();

  const backgroundColor = colors.bg.base;
  const textColor = colors.text.primary;

  // Loading state (Initial only)
  if (isInitialLoading) {
    return (
      <View style={styles.flex1}>
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar style="auto" />
        <VerseLoadingView />
      </View>
    );
  }

  return (
    <View style={styles.flex1}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar style="auto" />

      <View
        style={[
          styles.container,
          { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        {/* Swipe Area */}
        {verses.length > 0 ? (
          <GestureDetector gesture={gesture}>
            <View style={styles.contentContainer}>
              <View style={[styles.flex1, styles.centered, isApiFetching && { opacity: 0.3 }]}>
                <VerseCard
                  verse={currentVerse}
                  formattedReference={formattedReference}
                  animatedStyle={animatedStyle}
                />
              </View>
              {isApiFetching && (
                <View style={styles.loadingOverlay}>
                  <ActivityIndicator size="large" color={textColor} />
                </View>
              )}
            </View>
          </GestureDetector>
        ) : (
          <EmptyVerseList
            message={
              categorySelection.type === 'liked'
                ? '아직 저장된 말씀이 없어요'
                : '말씀을 찾을 수 없습니다'
            }
            subMessage={
              categorySelection.type === 'liked'
                ? '마음에 드는 구절의 하트 버튼을 눌러보세요'
                : '다른 주제를 선택해보세요'
            }
          />
        )}

        {/* FAB Button */}
        <Pressable style={styles.fabButton} onPress={() => setIsBottomSheetOpen(true)}>
          <Asset.Icon
            name="grid-outline"
            frameShape={Asset.frameShape.CircleLarge}
            backgroundColor={colors.primary.main}
            color={colors.text.inverse}
          />
        </Pressable>
      </View>

      {/* Header Buttons */}
      <VerseScreenHeader onClearLikedVerses={clearLikedVerses} />

      {/* Category BottomSheet */}
      <CategoryBottomSheet
        isOpen={isBottomSheetOpen}
        onClose={() => setIsBottomSheetOpen(false)}
        categories={categories}
        likedCount={likedVerses.length}
        isAllSelected={isAllSelected}
        isLikedSelected={isLikedSelected}
        isCategorySelected={isCategorySelected}
        onAllCategorySelect={handleAllCategorySelect}
        onLikedCategorySelect={handleLikedCategorySelect}
        onCategorySelect={handleCategorySelect}
      />
    </View>
  );
}
