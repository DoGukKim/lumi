import React, { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Markdown, { MarkdownIt } from 'react-native-markdown-display';

import {
  IS_ANDROID,
  primitives,
  semantics,
  useResponsiveTypography,
  useSemanticColor,
} from '@/shared';

interface MarkdownRendererProps {
  content: string;
}

const markdownItInstance = MarkdownIt({ typographer: true }).disable(['link', 'image']);

export const MarkdownRenderer = React.memo(function MarkdownRenderer({
  content,
}: MarkdownRendererProps) {
  const colors = useSemanticColor();
  const body1 = useResponsiveTypography('body1');
  const h3 = useResponsiveTypography('h3');
  const h4 = useResponsiveTypography('h4');
  const bodyBold = useResponsiveTypography('bodyBold');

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
        paragraph: {},
        heading2: {
          fontSize: 20,
          fontWeight: h3.fontWeight,
          lineHeight: h3.lineHeight,
          color: colors.text.primary,
          marginBottom: semantics.spacing['2xs'],
        },
        heading3: {
          fontSize: 18,
          fontWeight: h4.fontWeight,
          lineHeight: h4.lineHeight,
          color: colors.text.primary,
        },
        strong: {
          fontWeight: bodyBold.fontWeight,
        },
        em: {
          fontStyle: 'italic',
          color: colors.text.secondary,
        },
        s: {
          textDecorationLine: 'line-through',
          color: colors.text.muted,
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
          fontSize: IS_ANDROID ? h4.fontSize : h3.fontSize,
          lineHeight: IS_ANDROID ? h4.lineHeight : bodyBold.lineHeight,
          marginRight: semantics.spacing.xs,
        },
        ordered_list_icon: {
          color: colors.text.secondary,
          marginRight: semantics.spacing.xs,
        },
        hr: {
          backgroundColor: colors.border.transparent,
        },
        blockquote: {
          backgroundColor: colors.border.transparent,
          borderLeftColor: colors.text.primary,
          borderLeftWidth: 4,
          marginBottom: semantics.spacing.md,
          paddingHorizontal: semantics.spacing.sm,
        },
      }),
    [colors, body1, h3, h4, bodyBold],
  );

  return (
    <Markdown markdownit={markdownItInstance} style={markdownStyles}>
      {content}
    </Markdown>
  );
});
