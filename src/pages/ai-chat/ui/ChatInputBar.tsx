import { router, useFocusEffect } from 'expo-router';
import { ArrowUp, Square } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import {
  APPROACHING_LIMIT_CHARS,
  MAX_INPUT_CHARS,
  useChatQuotaStore,
  useChatStore,
} from '@/features/ai-chat';
import { useSubscription } from '@/features/subscription';
import { AppText, semantics, useSemanticColor } from '@/shared';

import { useChatActions } from '../model';
import { CharLimitWarning } from './CharLimitWarning';

interface ChatInputBarProps {
  autoFocus?: boolean;
}

export function ChatInputBar({ autoFocus = false }: ChatInputBarProps) {
  const [text, setText] = useState('');
  const [lineCount, setLineCount] = useState(1);
  const inputRef = useRef<TextInput>(null);
  const colors = useSemanticColor();

  useFocusEffect(
    useCallback(() => {
      if (autoFocus) {
        inputRef.current?.focus();
      }
    }, [autoFocus]),
  );

  const { sendMessage, handleStop } = useChatActions();
  const isStreaming = useChatStore((s) => s.isStreaming);
  const remaining = useChatQuotaStore((s) => s.remaining);
  const isQuotaLoading = useChatQuotaStore((s) => s.isLoading);
  const hasQuotaError = useChatQuotaStore((s) => s.hasError);
  const { isPremium } = useSubscription();
  const isQuotaExhausted = !isPremium && !isQuotaLoading && !hasQuotaError && remaining <= 0;

  const trimmed = text.trim();
  const isApproachingLimit =
    text.length >= APPROACHING_LIMIT_CHARS && text.length <= MAX_INPUT_CHARS;
  const isOverLimit = text.length > MAX_INPUT_CHARS;
  const canSend = trimmed.length > 0 && !isOverLimit && !isStreaming && !isQuotaExhausted;

  const handleSend = useCallback(() => {
    if (!canSend) return;
    sendMessage(trimmed);
    setText('');
  }, [canSend, trimmed, sendMessage]);

  const handleButtonPress = useCallback(() => {
    if (isStreaming) {
      handleStop();
    } else {
      handleSend();
    }
  }, [isStreaming, handleStop, handleSend]);

  if (!isPremium && isQuotaLoading) {
    return (
      <View style={[styles.wrapper]}>
        <View
          style={[
            styles.container,
            {
              backgroundColor: colors.bg.surface,
              borderColor: colors.bg.surface,
              borderRadius: semantics.radius.round,
            },
          ]}
        >
          <AppText typography="bodyLarge" style={[styles.input, { color: colors.text.muted }]}>
            무엇이든 루미에게 물어보세요.
          </AppText>
          <View style={[styles.sendButton, { backgroundColor: colors.text.disabled }]}>
            <ArrowUp size={18} color={colors.text.inverse} />
          </View>
        </View>
      </View>
    );
  }

  if (isQuotaExhausted) {
    return (
      <View style={styles.wrapper}>
        <AppText typography="captionMedium" colorToken="muted" style={styles.quotaDescription}>
          무료 질문을 모두 사용했어요
        </AppText>
        <Pressable
          onPress={() => router.push('/paywall')}
          style={({ pressed }) => [
            styles.paywallButton,
            { backgroundColor: colors.primary.main, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <AppText typography="bodyLarge" colorToken="inverse" style={styles.paywallText}>
            루미 프리미엄 구독하기
          </AppText>
        </Pressable>
      </View>
    );
  }

  const buttonActive = isStreaming || canSend;
  const buttonBg = buttonActive ? colors.primary.main : colors.text.disabled;

  const dynamicRadius = lineCount >= 2 ? semantics.radius.lg : semantics.radius.round;

  return (
    <View style={[styles.wrapper]}>
      {(isApproachingLimit || isOverLimit) && (
        <CharLimitWarning remaining={MAX_INPUT_CHARS - text.length} isOver={isOverLimit} />
      )}
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.bg.surface,
            borderColor: isOverLimit ? colors.feedback.warning : colors.bg.surface,
            borderRadius: dynamicRadius,
            boxShadow: semantics.color.light.shadow.card,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          onContentSizeChange={(e) => {
            const contentHeight = e.nativeEvent.contentSize.height;
            const lines = Math.round((contentHeight - 8) / 20);
            setLineCount(lines > 0 ? lines : 1);
          }}
          placeholder="무엇이든 루미에게 물어보세요."
          placeholderTextColor={colors.text.muted}
          multiline
          autoFocus={autoFocus}
          style={[styles.input, { color: colors.text.primary }]}
          editable={!isStreaming}
        />

        <Pressable
          onPress={handleButtonPress}
          disabled={!buttonActive}
          style={[styles.sendButton, { backgroundColor: buttonBg }]}
        >
          {isStreaming ? (
            <Square size={16} color={colors.text.inverse} fill={colors.text.inverse} />
          ) : (
            <ArrowUp size={18} color={colors.text.inverse} />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: semantics.spacing['3xs'],
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: semantics.spacing.xs,
    paddingHorizontal: semantics.spacing.md,
    paddingVertical: semantics.spacing.xs,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    maxHeight: 120,
    paddingTop: 0,
    paddingBottom: 0,
    textAlignVertical: 'center',
    lineHeight: 20,
  },
  sendButton: {
    alignSelf: 'flex-end',
    width: semantics.spacing['2xl'],
    height: semantics.spacing['2xl'],
    borderRadius: semantics.radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paywallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: semantics.spacing.xs,
    borderRadius: semantics.radius.lg,
    paddingVertical: 14,
    marginHorizontal: semantics.spacing['2xs'],
  },
  paywallText: {
    fontWeight: '600',
  },
  quotaDescription: {
    textAlign: 'center',
    marginBottom: semantics.spacing['2xs'],
  },
});
