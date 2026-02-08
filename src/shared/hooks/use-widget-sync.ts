import { NativeModules, Platform } from 'react-native';

import { Logger } from '@/shared/utils';

const { LumeWidgetModule } = NativeModules;

export function useWidgetSync() {
  const updateWidgetText = (text: string) => {
    // Web or other unsupported platforms guard
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;

    if (LumeWidgetModule?.updateWidgetText) {
      LumeWidgetModule.updateWidgetText(text);
    } else {
      Logger.warn('LumeWidgetModule is not available');
    }
  };

  return { updateWidgetText };
}
