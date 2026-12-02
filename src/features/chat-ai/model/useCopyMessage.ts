import * as Clipboard from 'expo-clipboard';
import { useCallback } from 'react';

import { generateHapticFeedback } from '@/shared/lib/device';
import { useToast } from '@/shared/ui/toast';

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
