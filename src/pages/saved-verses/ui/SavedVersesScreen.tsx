import { Ionicons } from '@expo/vector-icons';
import { useHeaderHeight } from '@react-navigation/elements';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React from 'react';
import { FlatList, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { type CategoryVerse, useLikedVerses } from '@/entities/verse';
import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText, FloatingActionButton } from '@/shared/ui';

import { SavedVerseCard } from './SavedVerseCard';

export function SavedVersesScreen() {
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const isAndroid = Platform.OS === 'android';

  const likedVerses = useLikedVerses();

  const paddingTop = headerHeight > 0 ? headerHeight + 10 : insets.top + 70;

  const renderItem = ({ item }: { item: CategoryVerse }) => <SavedVerseCard verse={item} />;

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="heart-outline" size={64} color={colors.text.muted} />
      <AppText typography="body1" colorToken="muted" style={styles.emptyText}>
        아직 저장된 말씀이 없습니다
      </AppText>
      <AppText typography="body2" colorToken="muted" style={styles.emptyText}>
        말씀 카드에서 하트를 눌러 저장해 보세요
      </AppText>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      {isAndroid && (
        <FloatingActionButton
          icon={(color) => <ChevronLeft size={24} color={color} />}
          onPress={() => router.back()}
          size={46}
          positionStyle={{ position: 'absolute', top: insets.top + 20, left: 20, zIndex: 10 }}
        />
      )}

      <FlatList
        data={likedVerses}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={[styles.header, { paddingTop }]}>
            <AppText typography="h1">마음에 새긴 말씀</AppText>
            <AppText typography="body2" colorToken="secondary" style={styles.subtitle}>
              좋아요한 말씀을 모아볼 수 있어요
            </AppText>
          </View>
        }
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.contentContainer,
          { paddingBottom: insets.bottom + 20 },
          likedVerses.length === 0 && styles.emptyList,
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: semantics.spacing.xl,
  },
  subtitle: {
    marginTop: semantics.spacing.xs,
  },
  separator: {
    height: semantics.spacing.md,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: semantics.spacing['2xl'],
  },
  emptyText: {
    textAlign: 'center',
  },
});
