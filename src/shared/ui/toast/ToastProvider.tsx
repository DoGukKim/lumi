import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';

import { semantics } from '../../config';
import { IS_ANDROID } from '../../lib/device';
import { Toast } from './Toast';
import { ToastContext, type ToastOptions } from './useToast';

const CTA_HEIGHT = 32;

interface ToastItem {
  id: number;
  message: string;
  duration: number;
  higherThanCTA: boolean;
}

function ToastOverlayWrapper({ children: wrapperChildren }: { children: React.ReactNode }) {
  if (Platform.OS === 'ios') {
    return <FullWindowOverlay>{wrapperChildren}</FullWindowOverlay>;
  }
  return <>{wrapperChildren}</>;
}

interface ToastOverlayProps {
  toast: ToastItem;
  dismiss: (id: number) => void;
}

function ToastOverlay({ toast, dismiss }: ToastOverlayProps) {
  const insets = useSafeAreaInsets();
  const { height } = useReanimatedKeyboardAnimation();

  const baseBottom =
    insets.bottom + (IS_ANDROID ? 80 : 60) + (toast.higherThanCTA ? CTA_HEIGHT : 0);
  const overlayStyle = useAnimatedStyle(() => {
    const keyboardBottom = -height.value + 70;
    return {
      bottom: Math.max(baseBottom, keyboardBottom),
    };
  });

  return (
    <ToastOverlayWrapper>
      <Animated.View style={[styles.overlay, overlayStyle]} pointerEvents="none">
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          duration={toast.duration}
          onDismiss={dismiss}
        />
      </Animated.View>
    </ToastOverlayWrapper>
  );
}

interface OverlayState {
  mounted: boolean;
  toast: ToastItem | null;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [overlayState, setOverlayState] = useState<OverlayState>({ mounted: false, toast: null });
  const nextId = useRef(0);
  const unmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback((id: number) => {
    setOverlayState((prev) => (prev.toast?.id === id ? { ...prev, toast: null } : prev));
  }, []);

  const show = useCallback((options: ToastOptions) => {
    if (unmountTimerRef.current) {
      clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
    const id = ++nextId.current;
    setOverlayState({
      mounted: true,
      toast: {
        id,
        message: options.message,
        duration: options.duration ?? 2000,
        higherThanCTA: options.higherThanCTA ?? false,
      },
    });
  }, []);

  useEffect(() => {
    if (overlayState.toast === null && overlayState.mounted) {
      unmountTimerRef.current = setTimeout(() => {
        setOverlayState((prev) => ({ ...prev, mounted: false }));
        unmountTimerRef.current = null;
      }, 300);
    }
    return () => {
      if (unmountTimerRef.current) {
        clearTimeout(unmountTimerRef.current);
        unmountTimerRef.current = null;
      }
    };
  }, [overlayState.toast, overlayState.mounted]);

  const contextValue = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {overlayState.mounted && overlayState.toast && (
        <ToastOverlay toast={overlayState.toast} dismiss={dismiss} />
      )}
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
