import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { useCallback } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { EmptyLikedVerseList, useLikedVerses, type Verse } from '@/entities/verse';
import { semantics, useSemanticColor } from '@/shared/config';
import { IS_ANDROID } from '@/shared/lib/device';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';
import { AppText } from '@/shared/ui/app-text';

import { SavedVerseCard } from './SavedVerseCard';

function Separator() {
  return <View style={styles.separator} />;
}

export function SavedVersesScreen() {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout();

  const likedVerses = useLikedVerses();

  const renderItem = useCallback(
    ({ item }: { item: Verse }) => <SavedVerseCard verse={item} />,
    [],
  );

  const renderEmpty = useCallback(() => <EmptyLikedVerseList />, []);

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg.base, paddingTop: IS_ANDROID ? 0 : paddingTop, paddingBottom },
      ]}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="뒤로가기"
          />
        }
      />

      <FlatList
        data={likedVerses}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText typography="title1" style={styles.headerText}>
              마음에 새긴 말씀
            </AppText>
            <AppText typography="label" colorToken="secondary" style={styles.subtitle}>
              좋아요한 말씀이 여기 모여요
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[styles.content, { paddingBottom }]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={Separator}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: semantics.layout.screenPaddingHorizontal,
  },
  header: {
    marginBottom: semantics.spacing.xl,
  },
  headerText: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: semantics.spacing['2xs'],
  },
  separator: {
    height: semantics.spacing.sm,
  },
});
