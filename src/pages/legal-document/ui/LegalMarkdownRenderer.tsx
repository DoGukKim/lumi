import { openBrowserAsync } from 'expo-web-browser';
import React, { useMemo } from 'react';
import { EnrichedMarkdownText, type MarkdownStyle } from 'react-native-enriched-markdown';

import { semantics, useSemanticColor } from '@/shared/config';
import { useResponsiveTypography } from '@/shared/lib';

interface LegalMarkdownRendererProps {
  content: string;
}

export const LegalMarkdownRenderer = React.memo(function LegalMarkdownRenderer({
  content,
}: LegalMarkdownRendererProps) {
  const colors = useSemanticColor();
  const body1 = useResponsiveTypography('body1');
  const h3 = useResponsiveTypography('title3');
  const h4 = useResponsiveTypography('subtitle1');

  const markdownStyle: MarkdownStyle = useMemo(
    () => ({
      paragraph: {
        color: colors.text.primary,
        fontSize: body1.fontSize,
        fontWeight: body1.fontWeight,
        lineHeight: body1.lineHeight,
      },
      h2: {
        fontSize: 20,
        fontWeight: h3.fontWeight,
        lineHeight: h3.lineHeight,
        color: colors.text.primary,
        marginBottom: semantics.spacing['2xs'],
      },
      h3: {
        fontSize: 18,
        fontWeight: h4.fontWeight,
        lineHeight: h4.lineHeight,
        color: colors.text.primary,
      },
      strong: {
        color: colors.text.primary,
      },
      em: {
        color: colors.text.secondary,
      },
      list: {
        fontSize: body1.fontSize,
        color: colors.text.primary,
        bulletColor: colors.text.secondary,
        markerColor: colors.text.secondary,
        gapWidth: semantics.spacing.xs,
        marginBottom: semantics.spacing.xs,
      },
      blockquote: {
        color: colors.text.primary,
        backgroundColor: colors.border.transparent,
        borderColor: colors.text.primary,
        borderWidth: 4,
        marginBottom: semantics.spacing.md,
        gapWidth: semantics.spacing.sm,
      },
      thematicBreak: {
        color: 'transparent',
        height: 0,
      },
      link: {
        color: colors.primary.main,
        underline: true,
      },
    }),
    [colors, body1, h3, h4],
  );

  return (
    <EnrichedMarkdownText
      markdown={content}
      markdownStyle={markdownStyle}
      onLinkPress={(event) => {
        openBrowserAsync(event.url);
      }}
      enableLinkPreview={false}
    />
  );
});
