import { Href, router } from 'expo-router';
import { useCallback, useRef } from 'react';
import { InteractionManager } from 'react-native';

/**
 * expo-router의 router를 래핑하여 애니메이션 및 제스처 완료 후
 * 안전하게 라우팅되도록 보장하는 커스텀 네비게이션 훅입니다.
 *
 * iOS 모달 제스처 등 화면 전환 도중 새 라우팅이 요청되면
 * 네비게이션 스택 바운스가 일어나는 현상을 방지합니다.
 */
export function useAppNavigation() {
  const isRoutingRef = useRef(false);

  const safeRoute = useCallback((action: () => void) => {
    if (isRoutingRef.current) return;
    isRoutingRef.current = true;

    InteractionManager.runAfterInteractions(() => {
      // setTimeout을 통해 다음 틱으로 라우팅을 한 번 더 미뤄
      // 네이티브 애니메이션/제스처의 완료가 완전히 프레임에 반영되도록 보장
      setTimeout(() => {
        action();
        setTimeout(() => {
          isRoutingRef.current = false;
        }, 300); // 300ms 동안 중복 라우팅 방지 (디바운스/쓰로틀 역할)
      }, 0);
    });
  }, []);

  const push = useCallback(
    (href: Href) => {
      safeRoute(() => {
        router.push(href);
      });
    },
    [safeRoute],
  );

  const replace = useCallback(
    (href: Href) => {
      safeRoute(() => {
        router.replace(href);
      });
    },
    [safeRoute],
  );

  const back = useCallback(() => {
    safeRoute(() => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.push('/');
      }
    });
  }, [safeRoute]);

  const dismiss = useCallback(() => {
    safeRoute(() => {
      router.dismiss();
    });
  }, [safeRoute]);

  const dismissAll = useCallback(() => {
    safeRoute(() => {
      router.dismissAll();
    });
  }, [safeRoute]);

  const setParams = useCallback(<T extends Record<string, string | number>>(params: T) => {
    // Params 업데이트는 즉시 반영해도 무방 (라우팅 애니메이션 유발 안함)
    router.setParams(params);
  }, []);

  return {
    push,
    replace,
    back,
    dismiss,
    dismissAll,
    setParams,
    canGoBack: router.canGoBack,
  };
}
