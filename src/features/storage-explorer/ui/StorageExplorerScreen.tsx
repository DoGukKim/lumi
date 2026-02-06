import { Feather } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

import { useStorageExplorer } from '../model/use-storage-explorer';

export function StorageExplorerScreen() {
  const { items, isLoading, refresh, deleteItem, clearAll } = useStorageExplorer();
  const colors = useSemanticColor();
  const insets = useSafeAreaInsets();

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
        <AppText typography="bodyBold" style={{ color: colors.text.primary }}>
          {item.key}
        </AppText>
        <AppText
          typography="caption"
          numberOfLines={3}
          style={{ color: colors.text.secondary, marginTop: 4 }}
        >
          {item.value || '(null)'}
        </AppText>
      </View>
      <Pressable
        onPress={() => handleDelete(item.key)}
        style={({ pressed }) => [styles.deleteButton, { opacity: pressed ? 0.7 : 1 }]}
        hitSlop={10}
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
            <Pressable onPress={handleClearAll} disabled={isLoading} hitSlop={10}>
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
          contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 20 }]}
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
    padding: 16,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  itemContent: {
    flex: 1,
    paddingRight: 10,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
