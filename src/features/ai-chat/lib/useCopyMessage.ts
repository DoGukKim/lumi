import * as Clipboard from 'expo-clipboard';
import { useCallback } from 'react';

import { haptic } from '@/shared/hooks';
import { useToast } from '@/shared/ui/toast';

import { COPY_TOAST } from '../model/constants';

export function useCopyMessage() {
  const toast = useToast();

  const copyToClipboard = useCallback(
    async (content: string) => {
      await Clipboard.setStringAsync(content);
      haptic('light');
      toast.show({ message: COPY_TOAST });
    },
    [toast],
  );

  return { copyToClipboard };
}
