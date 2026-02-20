import * as SecureStore from 'expo-secure-store';

const CHUNK_SIZE = 1800;
const CHUNK_COUNT_SUFFIX = '_chunk_count';

function getChunkKey(key: string, index: number): string {
  return `${key}_chunk_${index}`;
}

const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    const chunkCountStr = await SecureStore.getItemAsync(`${key}${CHUNK_COUNT_SUFFIX}`);

    if (chunkCountStr) {
      const chunkCount = parseInt(chunkCountStr, 10);
      const chunks: string[] = [];

      for (let i = 0; i < chunkCount; i++) {
        const chunk = await SecureStore.getItemAsync(getChunkKey(key, i));
        if (chunk === null) return null;
        chunks.push(chunk);
      }

      return chunks.join('');
    }

    return SecureStore.getItemAsync(key);
  },

  setItem: async (key: string, value: string): Promise<void> => {
    // 기존 청크 데이터 정리
    const existingCountStr = await SecureStore.getItemAsync(`${key}${CHUNK_COUNT_SUFFIX}`);

    if (existingCountStr) {
      const existingCount = parseInt(existingCountStr, 10);
      for (let i = 0; i < existingCount; i++) {
        await SecureStore.deleteItemAsync(getChunkKey(key, i));
      }
      await SecureStore.deleteItemAsync(`${key}${CHUNK_COUNT_SUFFIX}`);
    }

    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value);
      return;
    }

    // 청크로 분할하여 저장
    const chunkCount = Math.ceil(value.length / CHUNK_SIZE);

    for (let i = 0; i < chunkCount; i++) {
      const chunk = value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      await SecureStore.setItemAsync(getChunkKey(key, i), chunk);
    }

    await SecureStore.setItemAsync(`${key}${CHUNK_COUNT_SUFFIX}`, String(chunkCount));

    // 비청크 키가 남아있으면 정리
    try {
      await SecureStore.deleteItemAsync(key);
    } catch {
      // 키가 없으면 무시
    }
  },

  removeItem: async (key: string): Promise<void> => {
    const chunkCountStr = await SecureStore.getItemAsync(`${key}${CHUNK_COUNT_SUFFIX}`);

    if (chunkCountStr) {
      const chunkCount = parseInt(chunkCountStr, 10);
      for (let i = 0; i < chunkCount; i++) {
        await SecureStore.deleteItemAsync(getChunkKey(key, i));
      }
      await SecureStore.deleteItemAsync(`${key}${CHUNK_COUNT_SUFFIX}`);
    }

    await SecureStore.deleteItemAsync(key);
  },
};

export default ExpoSecureStoreAdapter;
