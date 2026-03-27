import { NativeModules, Platform } from 'react-native';

import { Logger } from '../logger';

const { LumiWidgetModule } = NativeModules;

export function useWidgetSync() {
  const updateWidgetText = (text: string) => {
    // Web or other unsupported platforms guard
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;

    if (LumiWidgetModule?.updateWidgetText) {
      LumiWidgetModule.updateWidgetText(text);
    } else {
      Logger.warn('LumiWidgetModule is not available');
    }
  };

  return { updateWidgetText };
}
