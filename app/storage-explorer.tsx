import { Redirect } from 'expo-router';

import { StorageExplorerScreen } from '@/features/storage-explorer';

export default function StorageExplorerRoute() {
  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  return <StorageExplorerScreen />;
}
