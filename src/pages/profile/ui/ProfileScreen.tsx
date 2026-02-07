import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSemanticColor } from '@/shared/hooks';
import { AppText } from '@/shared/ui';

// Profile Menu Item Component
function ProfileMenuItem({
  icon,
  label,
  value,
  onPress,
  isLast = false,
}: {
  icon?: string;
  label: string;
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
}) {
  const colors = useSemanticColor();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        { backgroundColor: pressed ? colors.bg.base : colors.bg.surface },
      ]}
    >
      <View style={styles.menuItemContent}>
        {/* Left Icon (Optional) */}
        {icon && (
          <View style={styles.iconContainer}>
            <AppText typography="body2" style={{ color: colors.text.primary }}>
              {icon}
            </AppText>
          </View>
        )}

        {/* Label and Value */}
        <View
          style={[
            styles.menuItemBody,
            !isLast && {
              borderBottomColor: colors.text.muted,
              borderBottomWidth: StyleSheet.hairlineWidth,
            },
          ]}
        >
          <AppText typography="body1" style={{ color: colors.text.primary, flex: 1 }}>
            {label}
          </AppText>
          {value && (
            <AppText typography="body2" style={{ color: colors.text.muted, marginRight: 8 }}>
              {value}
            </AppText>
          )}
          <AppText typography="body2" style={{ color: colors.text.muted }}>
            {'>'}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

// Profile Menu Group Component
function ProfileMenuGroup({ header, children }: { header?: string; children: ReactNode }) {
  const colors = useSemanticColor();

  return (
    <View style={styles.menuGroupContainer}>
      {header && (
        <AppText
          typography="h4"
          style={{ color: colors.text.muted, marginBottom: 8, marginLeft: 16 }}
        >
          {header}
        </AppText>
      )}
      <View
        style={[
          styles.menuGroup,
          { backgroundColor: colors.bg.surface, borderColor: colors.text.muted },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const colors = useSemanticColor();
  const router = useRouter();

  const backgroundColor = colors.bg.base; // Use subtle background for grouped list style
  const textColor = colors.text.primary;

  return (
    <View style={[styles.container, { backgroundColor, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={10}>
          <Ionicons name="chevron-back" size={28} color={textColor} />
        </Pressable>
        <AppText typography="h3" style={{ color: textColor }}>
          프로필
        </AppText>
        <View style={styles.headerRight} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Group 1: Settings & Features */}
        <ProfileMenuGroup>
          <ProfileMenuItem icon="bell.fill" label="알림" />
          <ProfileMenuItem icon="paintbrush.fill" label="화면 테마" />
          <ProfileMenuItem icon="square.grid.2x2.fill" label="위젯" />
          <ProfileMenuItem icon="creditcard.fill" label="결제 관리" />
          <ProfileMenuItem icon="envelope.fill" label="피드백하기" isLast />
        </ProfileMenuGroup>

        {/* Group 2: Legal & Info */}
        <ProfileMenuGroup header="법적 정보 및 기타">
          <ProfileMenuItem icon="shield.fill" label="개인정보 처리방침" />
          <ProfileMenuItem icon="doc.text.fill" label="이용 약관" isLast />
        </ProfileMenuGroup>

        {/* Group 3: Debug (Dev Only) */}
        {__DEV__ && (
          <ProfileMenuGroup header="개발자 도구">
            <ProfileMenuItem
              icon="folder.fill"
              label="저장소 탐색기"
              onPress={() => router.push('/storage-explorer')}
              isLast
            />
          </ProfileMenuGroup>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerRight: {
    width: 40,
  },
  scrollContent: {
    padding: 16,
    gap: 24,
  },
  menuGroupContainer: {
    marginBottom: 8,
  },
  menuGroup: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    minHeight: 52,
    justifyContent: 'center',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
  },
  iconContainer: {
    marginRight: 12,
    width: 24,
    alignItems: 'center',
  },
  menuItemBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // Push chevron to right
    paddingVertical: 16,
    paddingRight: 16,
  },
});
