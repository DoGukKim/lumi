import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

import { styles } from './VerseScreen.styles';

/**
 * VerseScreen 초기 로딩 화면
 */
export function VerseLoadingView() {
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();

  const backgroundColor = colors.bg.base;
  const textColor = colors.text.primary;

  return (
    <View
      style={[
        styles.container,
        styles.centered,
        { backgroundColor, paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <ActivityIndicator size="large" color={textColor} />
      <AppText style={[styles.loadingText, { color: textColor }]}>말씀을 불러오는 중...</AppText>
    </View>
  );
}
