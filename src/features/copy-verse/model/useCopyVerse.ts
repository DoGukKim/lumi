import * as Clipboard from 'expo-clipboard';
import { useCallback } from 'react';

import { generateHapticFeedback } from '@/shared/lib/device';
import { Logger } from '@/shared/lib/logger';
import { useToast } from '@/shared/ui/toast';

export function useCopyVerse() {
  const toast = useToast();

  const copyVerse = useCallback(
    async ({ content, reference }: { content: string; reference: string }) => {
      generateHapticFeedback({ type: 'tap' });

      try {
        const text = `"${content}"\n\n- ${reference} -`;
        await Clipboard.setStringAsync(text);
        generateHapticFeedback({ type: 'success' });
        toast.show({ message: '말씀이 클립보드에 복사되었습니다.' });
      } catch (error) {
        Logger.error('Copy to clipboard failed:', error);
        toast.show({ message: '텍스트 복사에 실패했습니다.' });
      }
    },
    [toast],
  );

  return { copyVerse };
}
