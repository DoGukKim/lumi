import { router } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import React, { Suspense, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useLegalDocumentVersions } from '@/entities/legal-document';
import { type LegalDocumentType } from '@/entities/legal-document';
import {
  AndroidHeaderButton,
  AndroidModalHeader,
  AppText,
  components,
  IS_ANDROID,
  Loading,
  semantics,
  useScreenLayout,
  useSemanticColor,
} from '@/shared';

import { LegalDocumentContent } from './LegalDocumentContent';
import { VersionPicker } from './VersionPicker';

const TITLE_MAP: Record<LegalDocumentType, string> = {
  privacy: '루미 개인정보 처리방침',
  terms: '루미 이용약관',
};

interface LegalDocumentScreenProps {
  type: LegalDocumentType;
}

export function LegalDocumentScreen({ type }: LegalDocumentScreenProps) {
  const colors = useSemanticColor();
  const { paddingTop, paddingBottom } = useScreenLayout();
  const { data: versions } = useLegalDocumentVersions(type);
  const [selectedVersionDate, setSelectedVersionDate] = useState(versions[0]?.versionDate ?? '');

  return (
    <View
      style={[
        styles.screen,
        { backgroundColor: colors.bg.base, paddingTop: IS_ANDROID ? 0 : paddingTop, paddingBottom },
      ]}
    >
      <AndroidModalHeader
        left={
          <AndroidHeaderButton
            icon={<ArrowLeft size={24} color={colors.text.primary} />}
            onPress={() => router.back()}
            accessibilityLabel="뒤로가기"
          />
        }
      />

      <View style={styles.header}>
        <AppText typography="headlineMedium">{TITLE_MAP[type]}</AppText>
        {versions.length > 0 && (
          <VersionPicker
            versions={versions}
            selectedVersionDate={selectedVersionDate}
            onVersionChange={setSelectedVersionDate}
          />
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {selectedVersionDate ? (
          <Suspense fallback={<Loading />}>
            <LegalDocumentContent type={type} versionDate={selectedVersionDate} />
          </Suspense>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: components.screen.paddingHorizontal,
    gap: semantics.spacing.sm,
    marginBottom: semantics.spacing.md,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: components.screen.paddingHorizontal,
    paddingBottom: 40,
  },
});
