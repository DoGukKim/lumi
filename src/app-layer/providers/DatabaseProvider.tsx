import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import React, { useEffect, useState } from 'react';

import { useLikedVersesStore } from '@/entities/verse';
import { useChatStore } from '@/features/ai-chat';
import { db, expoDb, Loading } from '@/shared';

import migrations from '../../../drizzle/migrations';

function DrizzleStudioDev() {
  useDrizzleStudio(expoDb);
  return null;
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const { success, error } = useMigrations(db, migrations);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!success) return;

    useLikedVersesStore.getState().hydrate();
    useChatStore.getState().hydrate();
    setReady(true);
  }, [success]);

  if (error) {
    throw error;
  }

  if (!ready) {
    return <Loading fullScreen accessibilityLabel="데이터베이스 초기화 중" />;
  }

  return (
    <>
      <DrizzleStudioDev />
      {children}
    </>
  );
}
