import { Feather } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { HIT_SLOP_MD, PRESSED_OPACITY, semantics, useSemanticColor } from '@/shared/config';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AppText } from '@/shared/ui/app-text';

import { useStorageExplorer } from '../model/useStorageExplorer';

export function StorageExplorerScreen() {
  const { items, isLoading, refresh, deleteItem, clearAll } = useStorageExplorer();
  const colors = useSemanticColor();
  const { paddingBottom, paddingTop } = useScreenLayout();

  const handleDelete = (key: string) => {
    Alert.alert('삭제 확인', `'${key}' 데이터를 삭제하시겠습니까?`, [
      { text: '취소', style: 'cancel' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: () => deleteItem(key),
      },
    ]);
  };

  const handleClearAll = () => {
    Alert.alert(
      '전체 삭제 확인',
      '모든 로컬 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '전체 삭제',
          style: 'destructive',
          onPress: clearAll,
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: { key: string; value: string | null } }) => (
    <View style={[styles.itemContainer, { borderBottomColor: colors.text.disabled }]}>
      <View style={styles.itemContent}>
        <AppText typography="subtitle2" style={{ color: colors.text.primary }}>
          {item.key}
        </AppText>
        <AppText
          typography="caption1"
          numberOfLines={3}
          style={{ color: colors.text.secondary, marginTop: semantics.spacing['2xs'] }}
        >
          {item.value || '(null)'}
        </AppText>
      </View>
      <Pressable
        onPress={() => handleDelete(item.key)}
        style={({ pressed }) => [styles.deleteButton, { opacity: pressed ? PRESSED_OPACITY : 1 }]}
        hitSlop={HIT_SLOP_MD}
      >
        <Feather name="trash-2" size={20} color={colors.feedback.error} />
      </Pressable>
    </View>
  );

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          title: '저장소 탐색기',
          headerRight: () => (
            <Pressable onPress={handleClearAll} disabled={isLoading} hitSlop={HIT_SLOP_MD}>
              <AppText typography="label" style={{ color: colors.feedback.error }}>
                전체 삭제
              </AppText>
            </Pressable>
          ),
        }}
      />
      <View style={[styles.container, { backgroundColor: colors.bg.base }]}>
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.key}
          contentContainerStyle={[styles.listContent, { paddingBottom, paddingTop }]}
          refreshing={isLoading}
          onRefresh={refresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AppText typography="body1" style={{ color: colors.text.secondary }}>
                저장된 데이터가 없습니다.
              </AppText>
            </View>
          }
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: semantics.spacing.md,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: semantics.spacing.sm,
    borderBottomWidth: 1,
  },
  itemContent: {
    flex: 1,
    paddingRight: 10,
  },
  deleteButton: {
    padding: semantics.spacing.xs,
  },
  emptyContainer: {
    padding: semantics.spacing['3xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
});
