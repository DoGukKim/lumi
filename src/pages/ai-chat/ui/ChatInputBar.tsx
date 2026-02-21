import { ArrowUp, Crown, Square } from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { MAX_INPUT_CHARS } from '@/features/ai-chat';
import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

import { CharLimitWarning } from './CharLimitWarning';

interface ChatInputBarProps {
  onSend: (content: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  paddingBottom?: number;
  isQuotaExhausted?: boolean;
  onPaywallPress?: () => void;
}

export function ChatInputBar({
  onSend,
  onStop,
  isStreaming,
  paddingBottom,
  isQuotaExhausted,
  onPaywallPress,
}: ChatInputBarProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const colors = useSemanticColor();

  const trimmed = text.trim();
  const isOverLimit = text.length > MAX_INPUT_CHARS;
  const canSend = trimmed.length > 0 && !isOverLimit && !isStreaming && !isQuotaExhausted;

  const handleSend = useCallback(() => {
    if (!canSend) return;
    onSend(trimmed);
    setText('');
  }, [canSend, trimmed, onSend]);

  const handleButtonPress = useCallback(() => {
    if (isStreaming) {
      onStop();
    } else {
      handleSend();
    }
  }, [isStreaming, onStop, handleSend]);

  if (isQuotaExhausted) {
    return (
      <View style={[styles.wrapper, paddingBottom != null && { paddingBottom }]}>
        <Pressable
          onPress={onPaywallPress}
          style={({ pressed }) => [
            styles.paywallButton,
            { backgroundColor: colors.primary.main, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Crown size={18} color="#FFFFFF" />
          <AppText typography="body1" style={styles.paywallText}>
            프리미엄 구독하기
          </AppText>
        </Pressable>
      </View>
    );
  }

  const buttonActive = isStreaming || canSend;
  const buttonBg = buttonActive ? colors.primary.main : colors.text.disabled;

  return (
    <View style={[styles.wrapper, paddingBottom != null && { paddingBottom }]}>
      {isOverLimit && <CharLimitWarning />}
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.bg.surface,
            borderColor: isOverLimit ? colors.feedback.warning : colors.bg.surface,
          },
        ]}
      >
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          placeholder="말씀에 대해 질문해 보세요"
          placeholderTextColor={colors.text.muted}
          multiline
          maxLength={MAX_INPUT_CHARS + 100}
          style={[styles.input, { color: colors.text.primary, maxHeight: 120 }]}
          editable={!isStreaming}
        />
        <Pressable
          onPress={handleButtonPress}
          disabled={!buttonActive}
          style={[styles.sendButton, { backgroundColor: buttonBg }]}
        >
          {isStreaming ? (
            <Square size={16} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <ArrowUp size={18} color="#FFFFFF" />
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: semantics.radius['2xl'],
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    paddingTop: 4,
    paddingBottom: 4,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: semantics.radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paywallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: semantics.radius['2xl'],
    paddingVertical: 14,
    marginHorizontal: 4,
  },
  paywallText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
