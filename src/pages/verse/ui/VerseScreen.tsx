import { QueryErrorResetBoundary, useQueryClient } from '@tanstack/react-query';
import React, { Suspense, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { categoryQueries } from '@/entities/category';
import { VerseErrorView } from '@/entities/verse';
import { ErrorBoundary, Loading, preloadLogoImages, useThemeAnimatedBackground } from '@/shared';

import { VerseContent } from './VerseContent';
import { VerseFloatingButtons } from './VerseFloatingButtons';

export function VerseScreen() {
  const queryClient = useQueryClient();

  useEffect(() => {
    categoryQueries.prefetchCategories(queryClient);
  }, [queryClient]);

  useEffect(() => {
    preloadLogoImages().catch(() => {});
  }, []);

  const { animatedBackgroundStyle } = useThemeAnimatedBackground();

  return (
    <Animated.View style={[styles.container, animatedBackgroundStyle]}>
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary
            fallbackRender={({ resetErrorBoundary }) => (
              <VerseErrorView onRetry={resetErrorBoundary} />
            )}
            onReset={reset}
          >
            <Suspense
              fallback={
                <Loading fullScreen accessibilityLabel="말씀을 불러오는 중..." size="large" />
              }
            >
              <VerseContent />
            </Suspense>
            <Suspense fallback={null}>
              <VerseFloatingButtons />
            </Suspense>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
