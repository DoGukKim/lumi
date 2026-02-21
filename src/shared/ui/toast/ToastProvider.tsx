import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';

import { semantics } from '@/shared/config';

import { Toast } from './Toast';
import { ToastContext, type ToastOptions } from './useToast';

interface ToastItem {
  id: number;
  message: string;
  duration: number;
}

function ToastOverlayWrapper({ children: wrapperChildren }: { children: React.ReactNode }) {
  if (Platform.OS === 'ios') {
    return <FullWindowOverlay>{wrapperChildren}</FullWindowOverlay>;
  }
  return <>{wrapperChildren}</>;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);
  const insets = useSafeAreaInsets();

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((options: ToastOptions) => {
    const id = ++nextId.current;
    setToasts((prev) => [
      ...prev,
      { id, message: options.message, duration: options.duration ?? 2000 },
    ]);
  }, []);

  const contextValue = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <ToastOverlayWrapper>
        <View style={[styles.overlay, { bottom: insets.bottom + 80 }]} pointerEvents="none">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              duration={toast.duration}
              onDismiss={() => dismiss(toast.id)}
            />
          ))}
        </View>
      </ToastOverlayWrapper>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: semantics.zIndex.system,
  },
});
