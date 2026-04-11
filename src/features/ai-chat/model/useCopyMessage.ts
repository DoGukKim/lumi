import * as Clipboard from 'expo-clipboard';
import { useCallback } from 'react';

import { generateHapticFeedback, useToast } from '@/shared';

import { COPY_TOAST } from './constants';

export function useCopyMessage() {
  const toast = useToast();

  const copyToClipboard = useCallback(
    async (content: string) => {
      generateHapticFeedback({ type: 'tap' });
      toast.show({ message: COPY_TOAST });
      await Clipboard.setStringAsync(content);
    },
    [toast],
  );

  return { copyToClipboard };
}
