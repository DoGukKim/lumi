import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { primitives, semantics, useResponsiveTypography, useSemanticColor } from '@/shared';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const colors = useSemanticColor();
  const body1 = useResponsiveTypography('body1');
  const h3 = useResponsiveTypography('h3');
  const h4 = useResponsiveTypography('h4');
  const bodyBold = useResponsiveTypography('bodyBold');
  const caption = useResponsiveTypography('caption');

  // colors·typo가 바뀔 때(라이트/다크 전환, 폰트 스케일)만 재계산 — 스트리밍 중 매 청크마다 재계산 방지
  const markdownStyles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          color: colors.text.primary,
          fontSize: body1.fontSize,
          fontWeight: body1.fontWeight,
          lineHeight: body1.lineHeight,
          letterSpacing: body1.letterSpacing,
          ...primitives.typography.platformNormalize,
        },
        paragraph: {
          marginTop: 0,
          marginBottom: semantics.spacing.sm,
        },
        heading1: {
          fontSize: h3.fontSize,
          fontWeight: h3.fontWeight,
          lineHeight: h3.lineHeight,
          color: colors.text.primary,
          marginTop: semantics.spacing.md,
          marginBottom: semantics.spacing.xs,
        },
        heading2: {
          fontSize: h4.fontSize,
          fontWeight: h4.fontWeight,
          lineHeight: h4.lineHeight,
          color: colors.text.primary,
          marginTop: semantics.spacing.sm,
          marginBottom: semantics.spacing['2xs'],
        },
        heading3: {
          fontSize: bodyBold.fontSize,
          fontWeight: bodyBold.fontWeight,
          lineHeight: bodyBold.lineHeight,
          color: colors.text.primary,
          marginTop: semantics.spacing.sm,
          marginBottom: semantics.spacing['2xs'],
        },
        strong: {
          fontWeight: bodyBold.fontWeight,
        },
        em: {
          fontStyle: 'italic',
        },
        link: {
          color: colors.primary.main,
          textDecorationLine: 'underline',
        },
        bullet_list: {
          marginVertical: semantics.spacing['xs'],
        },
        ordered_list: { marginVertical: semantics.spacing.xs },
        list_item: {
          marginVertical: semantics.spacing['2xs'],
        },
        bullet_list_icon: {
          color: colors.text.secondary,
          fontSize: 40,
          lineHeight: 33,
          marginRight: semantics.spacing.xs,
        },
        ordered_list_icon: {
          color: colors.text.secondary,
          fontSize: caption.fontSize,
          lineHeight: body1.lineHeight,
          marginRight: semantics.spacing.xs,
        },
        blockquote: {
          borderLeftWidth: 3,
          borderLeftColor: colors.primary.main,
          paddingLeft: semantics.spacing.sm,
          marginVertical: semantics.spacing.xs,
          backgroundColor: colors.primary.light,
          paddingVertical: semantics.spacing.xs,
          borderRadius: semantics.radius.xs,
        },
        hr: {
          backgroundColor: colors.text.muted,
          height: 1,
          marginVertical: semantics.spacing.sm,
        },
      }),
    [colors, body1, h3, h4, bodyBold, caption],
  );

  return <Markdown style={markdownStyles}>{content}</Markdown>;
}
