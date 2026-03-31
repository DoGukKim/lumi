import { useLocalSearchParams, useRouter } from 'expo-router';
import { X } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  AndroidHeaderButton,
  AndroidModalHeader,
  AppText,
  components,
  IS_IOS,
  semantics,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { VerseNotFoundView } from './VerseNotFoundView';

export function VerseDetailScreen() {
  const { content, reference } = useLocalSearchParams<{
    content: string;
    reference: string;
  }>();
  const router = useRouter();
  const colors = useSemanticColor();

  const { paddingTop, paddingBottom } = useScreenLayout();

  if (!content || !reference) {
    return <VerseNotFoundView onBack={() => router.back()} />;
  }

  return (
    <View style={styles.screen}>
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<X size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <ScrollView
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingTop: IS_IOS ? paddingTop : 0,
            paddingBottom,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <AppText
          typography="headlineSmall"
          style={styles.verseText}
          lineBreakStrategyIOS="hangul-word"
        >
          {content}
        </AppText>
        <AppText
          typography="titleMedium"
          style={[styles.referenceText, { color: colors.text.secondary }]}
        >
          - {reference} -
        </AppText>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: components.screen.paddingHorizontal,
  },
  verseText: {
    textAlign: 'center',
  },
  referenceText: {
    marginTop: semantics.spacing['xs'],
    textAlign: 'center',
  },
});
