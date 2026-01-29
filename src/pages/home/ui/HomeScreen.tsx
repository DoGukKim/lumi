import { Image } from 'expo-image';
import * as Notifications from 'expo-notifications';
import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';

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
        <AppText variant="t1">Welcome!</AppText>
        <HelloWave />
      </ThemedView>

      {/* 로컬 알림 테스트 버튼 */}
      <ThemedView style={styles.stepContainer}>
        <AppText variant="t4">알림 테스트</AppText>
        <Pressable style={styles.testButton} onPress={scheduleLocalNotification}>
          <AppText style={styles.testButtonText}>2초 후 알림 받기</AppText>
        </Pressable>
      </ThemedView>

      {/* Daily Verse Entry */}
      <ThemedView style={styles.stepContainer}>
        <AppText variant="t4">Daily Verse</AppText>
        <Link href="/verses" asChild>
          <Pressable style={styles.verseButton}>
            <AppText style={styles.verseButtonText}>Open Daily Verses</AppText>
          </Pressable>
        </Link>
      </ThemedView>

      {/* Typography Demo Entry */}
      <ThemedView style={styles.stepContainer}>
        <AppText variant="t4">Typography Demo</AppText>
        <Link href="/typography-demo" asChild>
          <Pressable style={styles.testButton}>
            <AppText style={styles.testButtonText}>Open Typography Demo</AppText>
          </Pressable>
        </Link>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <AppText variant="t4">Step 1: Try it</AppText>
        <AppText>
          Edit{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app/(tabs)/index.tsx
          </AppText>{' '}
          to see changes. Press{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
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
            <AppText variant="t4">Step 2: Explore</AppText>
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
        <AppText variant="t4">Step 3: Get a fresh start</AppText>
        <AppText>
          {`When you're ready, run `}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            npm run reset-project
          </AppText>{' '}
          to get a fresh{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app
          </AppText>{' '}
          directory. This will move the current{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app
          </AppText>{' '}
          to{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app-example
          </AppText>
          .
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
  testButton: {
    backgroundColor: '#4A90D9',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  testButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  verseButton: {
    backgroundColor: '#FFBE98', // Warm pastel orange/peach
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  verseButtonText: {
    color: '#2D3436',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
