import React, { useMemo } from 'react';
import { EnrichedMarkdownText, type MarkdownStyle } from 'react-native-enriched-markdown';

import { semantics, useSemanticColor } from '@/shared/config';
import { useResponsiveTypography } from '@/shared/lib';

interface MarkdownRendererProps {
  content: string;
}

function stripLinksAndImages(content: string): string {
  // ![alt](url) → alt
  let result = content.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  // [text](url) → text
  result = result.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  // <https://...> → https://...
  result = result.replace(/<(https?:\/\/[^>]+)>/g, '$1');
  return result;
}

// NOTE: md4cFlags에는 링크/이미지 비활성화 플래그가 없음 (underline만 지원).
// 따라서 문자열 전처리로 구문을 제거하고, link 스타일 + onLinkPress no-op으로 이중 방어.

export const MarkdownRenderer = React.memo(function MarkdownRenderer({
  content,
}: MarkdownRendererProps) {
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
      strikethrough: {
        color: colors.text.muted,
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
        color: colors.text.primary,
        underline: false,
      },
    }),
    [colors, body1, h3, h4],
  );

  const processedContent = useMemo(() => stripLinksAndImages(content), [content]);

  return (
    <EnrichedMarkdownText
      markdown={processedContent}
      markdownStyle={markdownStyle}
      onLinkPress={() => {}}
      enableLinkPreview={false}
    />
  );
});
