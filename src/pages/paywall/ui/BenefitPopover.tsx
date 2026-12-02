import { arrow, flip, offset, shift, useFloating } from '@floating-ui/react-native';
import { BadgeInfo } from 'lucide-react-native';
import { useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  type PressableInstance,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
} from 'react-native';

import { HIT_SLOP_MD, semantics, useElevation, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

const ARROW_SIZE = 8;

interface BenefitPopoverProps {
  content: string;
}

export function BenefitPopover({ content }: BenefitPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [preferredPlacement, setPreferredPlacement] = useState<'top' | 'bottom'>('top');
  const iconRef = useRef<PressableInstance>(null);
  const arrowRef = useRef<ViewInstance>(null);
  const colors = useSemanticColor();
  const elevation = useElevation();
  const { height: screenHeight } = useWindowDimensions();

  const { refs, floatingStyles, middlewareData, placement } = useFloating({
    sameScrollView: false,
    placement: preferredPlacement,
    middleware: [
      offset(ARROW_SIZE + 4),
      flip(),
      shift({ padding: semantics.spacing.md }),
      arrow({ element: arrowRef }), // eslint-disable-line react-hooks/refs -- @floating-ui API requires ref during render
    ],
  });

  function handleOpen() {
    iconRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setPreferredPlacement(y < screenHeight / 2 ? 'bottom' : 'top');
      setIsOpen(true);
    });
  }

  function handleClose() {
    setIsOpen(false);
  }

  const isTop = placement.startsWith('top');
  const arrowX = middlewareData.arrow?.x;

  return (
    <>
      <Pressable ref={iconRef} onPress={handleOpen} hitSlop={HIT_SLOP_MD} collapsable={false}>
        <BadgeInfo size={18} color={colors.text.secondary} />
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={handleClose}
        statusBarTranslucent
      >
        {/* 배경 — 탭하면 팝오버를 닫는다 */}
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

        {/* 콘텐츠 레이어 — 팝오버 영역 외의 터치는 아래로 통과시킨다 */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {/* 측정된 화면 좌표에 놓는 가상 기준점 (@floating-ui의 reference 역할) */}
          <View
            ref={refs.setReference}
            collapsable={false}
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: anchor.y,
              left: anchor.x,
              width: anchor.width,
              height: anchor.height,
            }}
          />

          {/* eslint-disable-next-line react-hooks/refs -- @floating-ui callback ref API */}
          <Pressable ref={refs.setFloating} collapsable={false} style={floatingStyles}>
            <View
              style={[
                styles.bubble,
                { backgroundColor: colors.bg.surface, boxShadow: elevation.elevated },
              ]}
            >
              <AppText typography="body2">{content}</AppText>
            </View>
            <View
              ref={arrowRef}
              style={[
                styles.arrow,
                {
                  backgroundColor: colors.bg.surface,
                  left: arrowX ?? 0,
                  ...(isTop ? { bottom: -ARROW_SIZE / 2 } : { top: -ARROW_SIZE / 2 }),
                },
              ]}
            />
          </Pressable>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bubble: {
    paddingHorizontal: semantics.spacing.md,
    paddingVertical: semantics.spacing.md,
    borderRadius: semantics.radius.lg,
    maxWidth: 240,
  },
  arrow: {
    position: 'absolute',
    width: ARROW_SIZE,
    height: ARROW_SIZE,
    transform: [{ rotate: '45deg' }],
  },
});
