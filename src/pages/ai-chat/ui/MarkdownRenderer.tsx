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
          fontSize: 16,
          fontWeight: '400',
          lineHeight: 24,
          letterSpacing: 0,
          ...primitives.typography.platformNormalize,
        },
        paragraph: {
          marginTop: 0,
          marginBottom: 8,
        },
        heading1: {
          fontSize: 22,
          fontWeight: '600',
          lineHeight: 31,
          color: colors.text.primary,
          marginTop: 16,
          marginBottom: 8,
        },
        heading2: {
          fontSize: 18,
          fontWeight: '600',
          lineHeight: 26,
          color: colors.text.primary,
          marginTop: 14,
          marginBottom: 6,
        },
        heading3: {
          fontSize: 16,
          fontWeight: '600',
          lineHeight: 24,
          color: colors.text.primary,
          marginTop: 12,
          marginBottom: 4,
        },
        strong: {
          fontWeight: '600',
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
          fontSize: 13,
          fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
          paddingHorizontal: 4,
          paddingVertical: 2,
          borderRadius: 4,
        },
        fence: {
          backgroundColor: colors.bg.surface,
          color: colors.text.primary,
          fontSize: 13,
          fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
          padding: 12,
          borderRadius: 8,
          marginVertical: 8,
        },
        code_block: {
          backgroundColor: colors.bg.surface,
          color: colors.text.primary,
          fontSize: 13,
          fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }),
          padding: 12,
          borderRadius: 8,
          marginVertical: 8,
        },
        bullet_list: { marginVertical: 4 },
        ordered_list: { marginVertical: 4 },
        list_item: { marginVertical: 2 },
        bullet_list_icon: {
          color: colors.text.secondary,
          fontSize: 14,
          lineHeight: 21,
          marginRight: 8,
        },
        ordered_list_icon: {
          color: colors.text.secondary,
          fontSize: 14,
          lineHeight: 21,
          marginRight: 8,
        },
        blockquote: {
          borderLeftWidth: 3,
          borderLeftColor: colors.primary.main,
          paddingLeft: 12,
          marginVertical: 8,
          opacity: 0.85,
        },
        hr: {
          backgroundColor: colors.text.muted,
          height: 1,
          marginVertical: 12,
        },
      }),
    [colors],
  );

  return <Markdown style={markdownStyles}>{content}</Markdown>;
}
