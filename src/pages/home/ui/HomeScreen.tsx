import { Image } from 'expo-image';
import * as Notifications from 'expo-notifications';
import { Link } from 'expo-router';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { HelloWave, ThemedText, ThemedView } from '@/shared/ui';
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
        <ThemedText type="title">Welcome!</ThemedText>
        <HelloWave />
      </ThemedView>

      {/* 로컬 알림 테스트 버튼 */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">알림 테스트</ThemedText>
        <Pressable style={styles.testButton} onPress={scheduleLocalNotification}>
          <ThemedText style={styles.testButtonText}>2초 후 알림 받기</ThemedText>
        </Pressable>
      </ThemedView>

      {/* Daily Affirmation Entry */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Daily Affirmation</ThemedText>
        <Link href="/affirmations" asChild>
          <Pressable style={styles.affirmationButton}>
            <ThemedText style={styles.affirmationButtonText}>Open Daily Affirmations</ThemedText>
          </Pressable>
        </Link>
      </ThemedView>

      {/* Typography Demo Entry */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Typography Demo</ThemedText>
        <Link href="/typography-demo" asChild>
          <Pressable style={styles.testButton}>
            <ThemedText style={styles.testButtonText}>Open Typography Demo</ThemedText>
          </Pressable>
        </Link>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 1: Try it</ThemedText>
        <ThemedText>
          Edit <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText> to see changes.
          Press{' '}
          <ThemedText type="defaultSemiBold">
            {Platform.select({
              ios: 'cmd + d',
              android: 'cmd + m',
              web: 'F12',
            })}
          </ThemedText>{' '}
          to open developer tools.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <Link href="/modal">
          <Link.Trigger>
            <ThemedText type="subtitle">Step 2: Explore</ThemedText>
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

        <ThemedText>
          {`Tap the Explore tab to learn more about what's included in this starter app.`}
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          {`When you're ready, run `}
          <ThemedText type="defaultSemiBold">npm run reset-project</ThemedText> to get a fresh{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> directory. This will move the current{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{' '}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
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
  affirmationButton: {
    backgroundColor: '#FFBE98', // Warm pastel orange/peach
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  affirmationButtonText: {
    color: '#2D3436',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
