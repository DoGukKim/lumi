import React from 'react';

import { Loading } from '@/shared/ui';

export function VerseLoadingView() {
  return <Loading fullScreen accessibilityLabel="말씀을 불러오는 중..." size="large" />;
}
