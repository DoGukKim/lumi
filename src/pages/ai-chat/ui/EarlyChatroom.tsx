import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { EARLY_CHAT_ACTIONS, EARLY_CHAT_TITLE, type VerseContext } from '@/features/ai-chat';
import { logoV2_200 } from '@/shared/assets';
import { semantics } from '@/shared/config';
import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

interface EarlyChatroomProps {
  verseContext: VerseContext | null;
  onActionPress: (prompt: string) => void;
  remaining?: number;
  limit?: number;
  isPremium?: boolean;
}

export function EarlyChatroom({
  verseContext,
  onActionPress,
  remaining,
  limit,
  isPremium,
}: EarlyChatroomProps) {
  const colors = useSemanticColor();

  return (
    <Animated.View
      style={styles.wrapper}
      entering={FadeIn.duration(400)}
      exiting={FadeOut.duration(200)}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        bounces={false}
        keyboardShouldPersistTaps="handled"
      >
        <Image source={logoV2_200} style={styles.logo} />

        <AppText typography="h3" colorToken="primary" style={styles.title}>
          {EARLY_CHAT_TITLE}
        </AppText>

        {verseContext && (
          <AppText typography="body2" colorToken="secondary" style={styles.subtitle}>
            {`현재 ${verseContext.bookName} ${verseContext.chapter}장 ${verseContext.verse}절을 보고 계시네요!`}
          </AppText>
        )}

        {!isPremium && remaining != null && limit != null && (
          <AppText typography="caption" colorToken="muted" style={styles.quotaText}>
            {`남은 무료 횟수: ${remaining}/${limit}`}
          </AppText>
        )}

        <View style={styles.actions}>
          {EARLY_CHAT_ACTIONS.map((action) => (
            <Pressable
              key={action.id}
              style={({ pressed }) => [
                styles.actionButton,
                {
                  borderColor: colors.text.muted,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
              onPress={() => {
                if (verseContext) {
                  const prompt = action.buildPrompt(
                    verseContext.bookName,
                    verseContext.chapter,
                    verseContext.verse,
                    verseContext.content,
                  );
                  onActionPress(prompt);
                }
              }}
              disabled={!verseContext}
            >
              <AppText typography="body2" colorToken="primary">
                {action.label}
              </AppText>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  logo: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 24,
  },
  quotaText: {
    textAlign: 'center',
    marginBottom: 8,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    borderWidth: 1,
    borderRadius: semantics.radius.lg,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
  },
});
