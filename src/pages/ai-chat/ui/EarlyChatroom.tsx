import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { EARLY_CHAT_ACTIONS, EARLY_CHAT_TITLE, type VerseContext } from '@/features/ai-chat';
import { AppText, logoV2_200, primitives, semantics, useSemanticColor } from '@/shared';

import { useChatActions } from '../model';

interface EarlyChatroomProps {
  verseContext: VerseContext | null;
}

export function EarlyChatroom({ verseContext }: EarlyChatroomProps) {
  const colors = useSemanticColor();
  const { sendMessage } = useChatActions();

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
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.logoContainer, { backgroundColor: colors.bg.surface }]}>
          <Image source={logoV2_200} style={styles.logo} />
        </View>

        <AppText typography="h3" style={styles.title}>
          {EARLY_CHAT_TITLE}
        </AppText>

        {verseContext && (
          <AppText typography="label" colorToken="secondary" style={styles.subtitle}>
            {`현재 ${verseContext.bookName} ${verseContext.chapter}장 ${verseContext.verse}절을 보고 계시네요!`}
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
                  );
                  sendMessage(prompt);
                }
              }}
              disabled={!verseContext}
            >
              <AppText typography="body1">{action.label}</AppText>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  container: {},
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: semantics.radius.round,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: semantics.shadow.card,
  },
  logo: {
    resizeMode: 'contain',
    width: 50,
    height: 50,
  },
  title: {
    marginTop: primitives.spacing[6],
  },
  subtitle: {},
  quotaText: {},
  actions: {
    marginTop: primitives.spacing[10],
    marginBottom: primitives.spacing[20],
  },
  actionButton: {
    paddingVertical: primitives.spacing[6],
  },
});
