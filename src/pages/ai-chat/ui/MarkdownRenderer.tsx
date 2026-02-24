import React, { useMemo } from 'react';
import { Platform, StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';

import { primitives, useSemanticColor } from '@/shared';

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const colors = useSemanticColor();

  // colors가 바뀔 때(라이트/다크 전환)만 재계산 — 스트리밍 중 매 청크마다 재계산 방지
  const markdownStyles = useMemo(
    () =>
      StyleSheet.create({
        body: {
          color: colors.text.primary,
          fontSize: primitives.typography.size.md.size,
          fontWeight: primitives.typography.weight.regular,
          lineHeight:
            primitives.typography.size.md.size * primitives.typography.size.md.lineHeightRatio,
          letterSpacing: primitives.typography.letterSpacing.normal,
          ...primitives.typography.platformNormalize,
        },
        paragraph: {
          marginTop: primitives.spacing[0],
          marginBottom: primitives.spacing[8],
        },
        heading1: {
          fontSize: primitives.typography.size.xl.size,
          fontWeight: primitives.typography.weight.semibold,
          lineHeight: Math.round(
            primitives.typography.size.xl.size * primitives.typography.size.xl.lineHeightRatio,
          ),
          color: colors.text.primary,
          marginTop: primitives.spacing[16],
          marginBottom: primitives.spacing[8],
        },
        heading2: {
          fontSize: primitives.typography.size.lg.size,
          fontWeight: primitives.typography.weight.semibold,
          lineHeight: Math.round(
            primitives.typography.size.lg.size * primitives.typography.size.lg.lineHeightRatio,
          ),
          color: colors.text.primary,
          marginTop: primitives.spacing[14],
          marginBottom: primitives.spacing[6],
        },
        heading3: {
          fontSize: primitives.typography.size.md.size,
          fontWeight: primitives.typography.weight.semibold,
          lineHeight:
            primitives.typography.size.md.size * primitives.typography.size.md.lineHeightRatio,
          color: colors.text.primary,
          marginTop: primitives.spacing[12],
          marginBottom: primitives.spacing[4],
        },
        strong: {
          fontWeight: primitives.typography.weight.semibold,
        },
        em: {
          fontStyle: 'italic',
        },
        link: {
          color: colors.primary.main,
          textDecorationLine: 'underline',
        },
        code_inline: {
          backgroundColor: colors.bg.surface,
          color: colors.text.primary,
          fontSize: primitives.typography.size.xs.size,
          fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
          paddingHorizontal: primitives.spacing[4],
          paddingVertical: primitives.spacing[2],
          borderRadius: primitives.radius[4],
        },
        fence: {
          backgroundColor: colors.bg.surface,
          color: colors.text.primary,
          fontSize: primitives.typography.size.xs.size,
          fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
          padding: primitives.spacing[12],
          borderRadius: primitives.radius[8],
          marginVertical: primitives.spacing[8],
        },
        code_block: {
          backgroundColor: colors.bg.surface,
          color: colors.text.primary,
          fontSize: primitives.typography.size.xs.size,
          fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
          padding: primitives.spacing[12],
          borderRadius: primitives.radius[8],
          marginVertical: primitives.spacing[8],
        },
        bullet_list: { marginVertical: primitives.spacing[4] },
        ordered_list: { marginVertical: primitives.spacing[4] },
        list_item: { marginVertical: primitives.spacing[2] },
        bullet_list_icon: {
          color: colors.text.secondary,
          fontSize: 40,
          lineHeight: 33,
          marginRight: primitives.spacing[8],
        },
        ordered_list_icon: {
          color: colors.text.secondary,
          fontSize: primitives.typography.size.md.size,
          lineHeight:
            primitives.typography.size.md.size * primitives.typography.size.md.lineHeightRatio,
          marginRight: primitives.spacing[8],
        },
        blockquote: {
          borderLeftWidth: 3,
          borderLeftColor: colors.primary.main,
          paddingLeft: primitives.spacing[12],
          marginVertical: primitives.spacing[8],
          opacity: 0.85,
        },
        hr: {
          backgroundColor: colors.text.muted,
          height: 1,
          marginVertical: primitives.spacing[12],
        },
      }),
    [],
  );

  return <Markdown style={markdownStyles}>{content}</Markdown>;
}
