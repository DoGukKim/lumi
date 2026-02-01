import { NativeModules, Platform } from 'react-native';

const { LumeWidgetModule } = NativeModules;

export function useWidgetSync() {
  const updateWidgetText = (text: string) => {
    // Web or other unsupported platforms guard
    if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;

    if (LumeWidgetModule?.updateWidgetText) {
      LumeWidgetModule.updateWidgetText(text);
    } else if (__DEV__) {
      console.warn('LumeWidgetModule is not available');
    }
  };

  return { updateWidgetText };
}
