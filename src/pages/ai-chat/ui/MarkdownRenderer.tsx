import React, { useMemo } from 'react';
import { EnrichedMarkdownText, type MarkdownStyle } from 'react-native-enriched-markdown';

import { semantics, useSemanticColor } from '@/shared/config';
import { getTypography } from '@/shared/lib/typography';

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

// 글꼴 배율은 네이티브가 적용하므로 기준 크기만 넘기고, 상한은 본문 토큰 기준으로 건다
const BODY = getTypography('body1');
const H2 = getTypography('title3');
const H3 = getTypography('subtitle1');

// NOTE: md4cFlags에는 링크/이미지 비활성화 플래그가 없음 (underline만 지원).
// 따라서 문자열 전처리로 구문을 제거하고, link 스타일 + onLinkPress no-op으로 이중 방어.

export const MarkdownRenderer = React.memo(function MarkdownRenderer({
  content,
}: MarkdownRendererProps) {
  const colors = useSemanticColor();

  const markdownStyle: MarkdownStyle = useMemo(
    () => ({
      paragraph: {
        color: colors.text.primary,
        fontSize: BODY.style.fontSize,
        fontWeight: BODY.style.fontWeight,
        lineHeight: BODY.style.lineHeight,
      },
      h2: {
        fontSize: H2.style.fontSize,
        fontWeight: H2.style.fontWeight,
        lineHeight: H2.style.lineHeight,
        color: colors.text.primary,
        marginBottom: semantics.spacing['2xs'],
      },
      h3: {
        fontSize: H3.style.fontSize,
        fontWeight: H3.style.fontWeight,
        lineHeight: H3.style.lineHeight,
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
        fontSize: BODY.style.fontSize,
        color: colors.text.primary,
        bulletColor: colors.text.secondary,
        markerColor: colors.text.secondary,
        gapWidth: semantics.spacing.xs,
        marginBottom: semantics.spacing.xs,
      },
      blockquote: {
        color: colors.text.primary,
        backgroundColor: 'transparent',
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
    [colors],
  );

  const processedContent = useMemo(() => stripLinksAndImages(content), [content]);

  return (
    <EnrichedMarkdownText
      markdown={processedContent}
      markdownStyle={markdownStyle}
      maxFontSizeMultiplier={BODY.maxFontSizeMultiplier}
      onLinkPress={() => {}}
      enableLinkPreview={false}
    />
  );
});
