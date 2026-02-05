import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyVerseList, VerseCard } from '@/entities/verse';
import { useSemanticColor } from '@/shared/hooks';
import { Asset } from '@/shared/ui';

import { useVerseData } from '../model';
import { VerseLoadingView } from './VerseLoadingView';
import { styles } from './VerseScreen.styles';
import { VerseScreenHeader } from './VerseScreenHeader';

export function VerseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  const {
    // Data
    verses,
    currentVerse,
    formattedReference,
    categorySelection,
    // Loading states
    isInitialLoading,
    isApiFetching,
    // Gesture
    gesture,
    animatedStyle,
    // Handlers
    clearLikedVerses,
  } = useVerseData();

  const backgroundColor = colors.bg.base;
  const textColor = colors.text.primary;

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

        <Pressable style={styles.fabButton} onPress={() => router.push('/category-selection')}>
          <Asset.Icon
            name="grid-outline"
            frameShape={Asset.frameShape.CircleLarge}
            backgroundColor={colors.primary.main}
            color={colors.text.inverse}
          />
        </Pressable>
      </View>

      <VerseScreenHeader onClearLikedVerses={clearLikedVerses} />
    </View>
  );
}
