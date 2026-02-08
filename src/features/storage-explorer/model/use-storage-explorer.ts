import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { Logger } from '@/shared/utils';

export type StorageItem = {
  key: string;
  value: string | null;
};

export function useStorageExplorer() {
  const [items, setItems] = useState<StorageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadItems = useCallback(async () => {
    setIsLoading(true);
    try {
      const keys = await AsyncStorage.getAllKeys();
      const result = await AsyncStorage.multiGet(keys);

      const storageItems: StorageItem[] = result.map(([key, value]) => ({
        key,
        value,
      }));

      // Sort keys alphabetically
      storageItems.sort((a, b) => a.key.localeCompare(b.key));

      setItems(storageItems);
    } catch (error) {
      Logger.error('Failed to load storage items:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteItem = useCallback(
    async (key: string) => {
      try {
        await AsyncStorage.removeItem(key);
        await loadItems();
      } catch (error) {
        Logger.error(`Failed to delete item ${key}:`, error);
      }
    },
    [loadItems],
  );

  const clearAll = useCallback(async () => {
    try {
      await AsyncStorage.clear();
      await loadItems();
    } catch (error) {
      Logger.error('Failed to clear storage:', error);
    }
  }, [loadItems]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  return {
    items,
    isLoading,
    refresh: loadItems,
    deleteItem,
    clearAll,
  };
}
