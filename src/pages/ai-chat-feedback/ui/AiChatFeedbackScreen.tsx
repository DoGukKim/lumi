import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { useChatStore } from '@/entities/chat';
import { useFeedback } from '@/features/chat-ai';
import { semantics, useSemanticColor } from '@/shared/config';
import { IS_ANDROID } from '@/shared/lib/device';
import { useScreenLayout } from '@/shared/lib/useScreenLayout';
import { AndroidHeaderButton, AndroidModalHeader } from '@/shared/ui/android-modal-header';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Switch } from '@/shared/ui/switch';

const HEADER_EXPANDED_OFFSET = 72;

const REASON_TAGS = [
  { key: 'inappropriate', label: '부적절하거나 불쾌해요' },
  { key: 'unhelpful', label: '도움이 되지 않아요' },
  { key: 'inaccurate', label: '정보가 부정확해요' },
  { key: 'other', label: '기타' },
] as const;

type ReasonKey = (typeof REASON_TAGS)[number]['key'];

export function AiChatFeedbackScreen() {
  const colors = useSemanticColor();
  const { messageId } = useLocalSearchParams<{ messageId: string }>();
  const { paddingTop, paddingBottom } = useScreenLayout({
    headerOffset: IS_ANDROID ? HEADER_EXPANDED_OFFSET : 0,
  });

  const message = useChatStore((s) => {
    const room = s.activeRoomId ? s.roomsMap[s.activeRoomId] : undefined;
    return room?.messages.find((m) => m.id === messageId) ?? null;
  });

  const { submitDislikeFeedback } = useFeedback();

  useEffect(() => {
    if (!message) {
      router.back();
    }
  }, [message]);

  const [selectedReasons, setSelectedReasons] = useState<Record<ReasonKey, boolean>>({
    inappropriate: false,
    unhelpful: false,
    inaccurate: false,
    other: false,
  });
  const [feedbackDetail, setFeedbackDetail] = useState('');
  const [isAccordionOpen, setIsAccordionOpen] = useState(true);

  const hasSelection = Object.values(selectedReasons).some(Boolean);

  if (!message) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
        <AndroidModalHeader
          left={
            <AndroidHeaderButton
              icon={<ArrowLeft size={24} color={colors.text.primary} />}
              onPress={() => router.back()}
              accessibilityLabel="닫기"
            />
          }
        />
      </View>
    );
  }

  function handleToggleReason(key: ReasonKey) {
    setSelectedReasons((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleSubmit() {
    if (!message || !hasSelection) return;

    const selectedKeys = REASON_TAGS.filter((tag) => selectedReasons[tag.key]).map(
      (tag) => tag.label,
    );
    const reasonTag = selectedKeys.join(',');

    submitDislikeFeedback(message, {
      reasonTag,
      feedbackDetail: selectedReasons.other && feedbackDetail.trim() ? feedbackDetail.trim() : null,
      isInappropriate: selectedReasons.inappropriate,
    });

    router.back();
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg.base }]}>
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="닫기"
          />
        }
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: IS_ANDROID ? 0 : paddingTop, paddingBottom },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <AppText typography="title3" style={styles.title}>
          이렇게 평가하신 이유는 무엇인가요?
        </AppText>

        <View
          style={[
            styles.accordionContainer,
            { backgroundColor: colors.bg.surface, borderRadius: semantics.radius.md },
          ]}
        >
          <Pressable
            onPress={() => setIsAccordionOpen((prev) => !prev)}
            style={styles.accordionHeader}
          >
            <AppText typography="body1" style={styles.accordionTitle}>
              발생한 모든 문제를 선택하세요.
            </AppText>
            {isAccordionOpen ? (
              <ChevronUp size={20} color={colors.text.muted} />
            ) : (
              <ChevronDown size={20} color={colors.text.muted} />
            )}
          </Pressable>

          {isAccordionOpen && (
            <View style={styles.accordionContent}>
              {REASON_TAGS.map((tag) => (
                <View key={tag.key} style={styles.reasonRow}>
                  <AppText typography="body1" style={styles.reasonLabel}>
                    {tag.label}
                  </AppText>
                  <Switch
                    checked={selectedReasons[tag.key]}
                    onChange={() => handleToggleReason(tag.key)}
                  />
                </View>
              ))}
            </View>
          )}
        </View>

        {selectedReasons.other && (
          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.bg.surface,
                color: colors.text.primary,
                borderRadius: semantics.radius.md,
              },
            ]}
            placeholder="어떤 문제가 있었나요?"
            placeholderTextColor={colors.text.muted}
            multiline
            textAlignVertical="top"
            value={feedbackDetail}
            onChangeText={setFeedbackDetail}
          />
        )}

        <Button
          variant="primary"
          size="xlarge"
          display="block"
          disabled={!hasSelection}
          onPress={handleSubmit}
        >
          보내기
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingHorizontal: semantics.spacing.xl,
  },
  title: {
    marginBottom: semantics.spacing.lg,
  },
  accordionContainer: {
    marginBottom: semantics.spacing.md,
    overflow: 'hidden',
  },
  accordionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: semantics.spacing.md,
    paddingHorizontal: semantics.spacing.md,
  },
  accordionTitle: {
    flex: 1,
  },
  accordionContent: {
    paddingHorizontal: semantics.spacing.md,
    paddingBottom: semantics.spacing.md,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: semantics.spacing.sm,
  },
  reasonLabel: {
    flex: 1,
  },
  textArea: {
    minHeight: 120,
    padding: semantics.spacing.md,
    marginBottom: semantics.spacing.md,
    fontSize: semantics.typography.body1.size,
  },
});
