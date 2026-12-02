import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { useDrizzleStudio } from 'expo-drizzle-studio-plugin';
import React, { useEffect, useState } from 'react';

import { useChatStore } from '@/entities/chat';
import { useLikedVersesStore } from '@/entities/verse';
import { db, expoDb } from '@/shared/lib/database';
import { Loading } from '@/shared/ui/loading';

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

    useLikedVersesStore.getState().loadFromDb();
    useChatStore.getState().hydrate();
    setReady(true); // eslint-disable-line react-hooks/set-state-in-effect -- 1회성 DB 초기화 완료 시점 전환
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
