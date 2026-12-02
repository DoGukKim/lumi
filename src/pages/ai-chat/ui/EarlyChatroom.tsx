import { Image } from 'expo-image';
import React, { useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { type VerseContext } from '@/entities/chat';
import { formatVerseReference } from '@/entities/verse';
import { EARLY_CHAT_ACTIONS, EARLY_CHAT_TITLE } from '@/features/chat-ai';
import { logo } from '@/shared/assets';
import { ANIMATION, PRESS_SCALE, semantics, useElevation, useSemanticColor } from '@/shared/config';
import { AppText } from '@/shared/ui/app-text';

import { useChatActions } from '../model/ChatActionsContext';

interface EarlyChatroomProps {
  verseContext: VerseContext | null;
}

export function EarlyChatroom({ verseContext }: EarlyChatroomProps) {
  const { sendMessage } = useChatActions();

  return (
    <Animated.View entering={FadeIn.duration(400)} exiting={FadeOut.duration(200)}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.logoContainer, { marginBottom: semantics.spacing['xs'] }]}>
          <Image source={logo} style={styles.logo} contentFit="contain" />
        </View>

        <AppText typography="title3">{EARLY_CHAT_TITLE}</AppText>

        {verseContext && (
          <AppText typography="label" colorToken="secondary">
            {`현재 ${formatVerseReference(verseContext, 'full')}을 보고 계시네요!`}
          </AppText>
        )}

        <View style={styles.actions}>
          {EARLY_CHAT_ACTIONS.map((action) => (
            <ActionChip
              key={action.id}
              action={action}
              verseContext={verseContext}
              sendMessage={sendMessage}
            />
          ))}
        </View>
      </ScrollView>
    </Animated.View>
  );
}

interface ActionChipProps {
  action: (typeof EARLY_CHAT_ACTIONS)[number];
  verseContext: VerseContext | null;
  sendMessage: (content: string, prompt?: string) => void;
}

function ActionChip({ action, verseContext, sendMessage }: ActionChipProps) {
  const colors = useSemanticColor();
  const elevation = useElevation();
  const scale = useSharedValue(1);
  const pendingMessage = useRef<{ label: string; prompt: string } | null>(null);

  const flushPendingMessage = useCallback(() => {
    if (pendingMessage.current !== null) {
      sendMessage(pendingMessage.current.label, pendingMessage.current.prompt);
      pendingMessage.current = null;
    }
  }, [sendMessage]);

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(PRESS_SCALE, { duration: ANIMATION.press.duration }); // eslint-disable-line react-hooks/immutability -- Reanimated SharedValue API
  }, [scale]);

  const handlePressOut = useCallback(() => {
    // eslint-disable-next-line react-hooks/immutability -- Reanimated SharedValue .value API
    scale.value = withTiming(1, { duration: ANIMATION.press.duration }, (finished) => {
      'worklet';
      if (finished) {
        scheduleOnRN(flushPendingMessage);
      }
    });
  }, [scale, flushPendingMessage]);

  const handlePress = useCallback(() => {
    if (verseContext) {
      pendingMessage.current = {
        label: action.label,
        prompt: action.buildPrompt(verseContext.bookName, verseContext.chapter, verseContext.verse),
      };
    }
  }, [action, verseContext]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={!verseContext}
        style={[
          styles.actionButton,
          { backgroundColor: colors.bg.surface, boxShadow: elevation.card },
        ]}
      >
        <AppText typography="body1">{action.label}</AppText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {},
  logoContainer: {
    alignItems: 'flex-start',
    marginLeft: -semantics.spacing.md,
  },
  logo: {
    width: 76,
    height: 76,
  },
  actions: {
    marginTop: semantics.spacing.xs,
    marginBottom: semantics.spacing.md,
    gap: semantics.spacing.xs,
  },
  actionButton: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    paddingVertical: semantics.spacing.xs,
    paddingHorizontal: 18,
    borderRadius: semantics.radius['xl'],
  },
});
