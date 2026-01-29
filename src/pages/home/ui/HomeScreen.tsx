import { Image } from 'expo-image';
import * as Notifications from 'expo-notifications';
import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { useSemanticColor } from '@/shared';
import { AppText, HelloWave, ThemedView } from '@/shared/ui';
import { ParallaxScrollView } from '@/widgets/parallax-header';

// 2초 후 로컬 알림 예약
async function scheduleLocalNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Lume 알림 테스트',
      body: '2초 후에 도착한 로컬 알림입니다!',
      data: { screen: 'home' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
    },
  });
  alert('2초 후 알림이 예약되었습니다!');
}

export function HomeScreen() {
  const colors = useSemanticColor();

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <AppText typography="h1">Welcome!</AppText>
        <HelloWave />
      </ThemedView>

      {/* 로컬 알림 테스트 버튼 */}
      <ThemedView style={styles.stepContainer}>
        <AppText typography="h4">알림 테스트</AppText>
        <Pressable
          style={[styles.button, { backgroundColor: colors.action.primary }]}
          onPress={scheduleLocalNotification}
        >
          <AppText typography="bodyBold" style={{ color: colors.text.onPrimary }}>
            2초 후 알림 받기
          </AppText>
        </Pressable>
      </ThemedView>

      {/* Daily Verse Entry */}
      <ThemedView style={styles.stepContainer}>
        <AppText typography="h4">Daily Verse</AppText>
        <Link href="/verses" asChild>
          <Pressable style={[styles.button, { backgroundColor: colors.action.primary }]}>
            <AppText typography="bodyBold" style={{ color: colors.text.onPrimary }}>
              Open Daily Verses
            </AppText>
          </Pressable>
        </Link>
      </ThemedView>

      {/* Typography Demo Entry */}
      <ThemedView style={styles.stepContainer}>
        <AppText typography="h4">Typography Demo</AppText>
        <Link href="/typography-demo" asChild>
          <Pressable style={[styles.button, { backgroundColor: colors.action.primary }]}>
            <AppText typography="bodyBold" style={{ color: colors.text.onPrimary }}>
              Open Typography Demo
            </AppText>
          </Pressable>
        </Link>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <AppText typography="h4">Step 1: Try it</AppText>
        <AppText>
          Edit <AppText typography="bodyBold">app/(tabs)/index.tsx</AppText> to see changes. Press{' '}
          <AppText typography="bodyBold">
            {Platform.select({
              ios: 'cmd + d',
              android: 'cmd + m',
              web: 'F12',
            })}
          </AppText>{' '}
          to open developer tools.
        </AppText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <Link href="/verses">
          <Link.Trigger>
            <AppText typography="h4">Step 2: Explore</AppText>
          </Link.Trigger>
          <Link.Preview />
          <Link.Menu>
            <Link.MenuAction title="Action" icon="cube" onPress={() => alert('Action pressed')} />
            <Link.MenuAction
              title="Share"
              icon="square.and.arrow.up"
              onPress={() => alert('Share pressed')}
            />
            <Link.Menu title="More" icon="ellipsis">
              <Link.MenuAction
                title="Delete"
                icon="trash"
                destructive
                onPress={() => alert('Delete pressed')}
              />
            </Link.Menu>
          </Link.Menu>
        </Link>

        <AppText>
          {`Tap the Explore tab to learn more about what's included in this starter app.`}
        </AppText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <AppText typography="h4">Step 3: Get a fresh start</AppText>
        <AppText>
          {`When you're ready, run `}
          <AppText typography="bodyBold">npm run reset-project</AppText> to get a fresh{' '}
          <AppText typography="bodyBold">app</AppText> directory. This will move the current{' '}
          <AppText typography="bodyBold">app</AppText> to{' '}
          <AppText typography="bodyBold">app-example</AppText>.
        </AppText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
});
