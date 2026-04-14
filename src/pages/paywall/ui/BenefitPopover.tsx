import { arrow, flip, offset, shift, useFloating } from '@floating-ui/react-native';
import { BadgeInfo } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { semantics, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui';

const ARROW_SIZE = 8;

interface BenefitPopoverProps {
  content: string;
}

export function BenefitPopover({ content }: BenefitPopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [preferredPlacement, setPreferredPlacement] = useState<'top' | 'bottom'>('top');
  const iconRef = useRef<View>(null);
  const arrowRef = useRef<View>(null);
  const colors = useSemanticColor();
  const { height: screenHeight } = useWindowDimensions();

  const { refs, floatingStyles, middlewareData, placement } = useFloating({
    sameScrollView: false,
    placement: preferredPlacement,
    middleware: [
      offset(ARROW_SIZE + 4),
      flip(),
      shift({ padding: 16 }),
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
      <Pressable ref={iconRef} onPress={handleOpen} hitSlop={10} collapsable={false}>
        <BadgeInfo size={18} color={colors.text.secondary} />
      </Pressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="none"
        onRequestClose={handleClose}
        statusBarTranslucent
      >
        {/* Backdrop — closes popover on tap */}
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

        {/* Content layer — passes touches through except on popover */}
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {/* Virtual reference at measured screen position */}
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

          {/* Floating popover */}
          {/* eslint-disable-next-line react-hooks/refs -- @floating-ui callback ref API */}
          <Pressable ref={refs.setFloating} collapsable={false} style={floatingStyles}>
            {/* Bubble */}
            <View
              style={[
                styles.bubble,
                { backgroundColor: colors.bg.surface, boxShadow: colors.shadow.elevated },
              ]}
            >
              <AppText typography="body2">{content}</AppText>
            </View>
            {/* Arrow */}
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
