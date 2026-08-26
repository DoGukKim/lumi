import { NativeModules, Platform } from 'react-native';

import { Logger } from '../logger';

const { LumiWidgetModule } = NativeModules;

export function useWidgetSync() {
  const updateWidgetText = (text: string) => {
    // 웹 등 위젯을 지원하지 않는 플랫폼 가드
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;

    if (LumiWidgetModule?.updateWidgetText) {
      LumiWidgetModule.updateWidgetText(text);
    } else {
      Logger.warn('LumiWidgetModule is not available');
    }
  };

  return { updateWidgetText };
}
