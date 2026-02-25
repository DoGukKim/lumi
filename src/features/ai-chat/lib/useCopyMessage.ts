import * as Clipboard from 'expo-clipboard';
import { useCallback } from 'react';

import { haptic, useToast } from '@/shared';

import { COPY_TOAST } from '../model/constants';

export function useCopyMessage() {
  const toast = useToast();

  const copyToClipboard = useCallback(
    async (content: string) => {
      haptic('light');
      toast.show({ message: COPY_TOAST });
      await Clipboard.setStringAsync(content);
    },
    [toast],
  );

  return { copyToClipboard };
}
