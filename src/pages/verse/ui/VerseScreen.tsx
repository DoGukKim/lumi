import { QueryErrorResetBoundary, useQueryClient } from '@tanstack/react-query';
import React, { Suspense, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { verseCategoryQueries } from '@/entities/verse-category';
import { preloadLogoImages } from '@/shared/assets';
import { useThemeAnimatedBackground } from '@/shared/config';
import { ErrorBoundary } from '@/shared/ui/error-boundary';
import { Loading } from '@/shared/ui/loading';

import { VerseErrorView } from './VerseErrorView';
import { VersePageContent } from './VersePageContent';

export function VerseScreen() {
  const queryClient = useQueryClient();

  useEffect(() => {
    verseCategoryQueries.prefetchVerseCategories(queryClient);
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
              <VersePageContent />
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
