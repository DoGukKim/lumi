import { Image } from 'expo-image';
import { Platform, StyleSheet } from 'react-native';

import { AppText, Collapsible, ExternalLink, IconSymbol, ThemedView } from '@/shared/ui';
import { ParallaxScrollView } from '@/widgets/parallax-header';

export function ExploreScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <AppText variant="t1" style={styles.titleText}>
          Explore
        </AppText>
      </ThemedView>
      <AppText>This app includes example code to help you get started.</AppText>
      <Collapsible title="File-based routing">
        <AppText>
          This app has two screens:{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app/(tabs)/index.tsx
          </AppText>{' '}
          and{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app/(tabs)/explore.tsx
          </AppText>
        </AppText>
        <AppText>
          The layout file in{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            app/(tabs)/_layout.tsx
          </AppText>{' '}
          sets up the tab navigator.
        </AppText>
        <ExternalLink href="https://docs.expo.dev/router/introduction">
          <AppText variant="t5" style={{ color: '#0a7ea4' }}>
            Learn more
          </AppText>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Android, iOS, and web support">
        <AppText>
          You can open this project on Android, iOS, and the web. To open the web version, press{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            w
          </AppText>{' '}
          in the terminal running this project.
        </AppText>
      </Collapsible>
      <Collapsible title="Images">
        <AppText>
          For static images, you can use the{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            @2x
          </AppText>{' '}
          and{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            @3x
          </AppText>{' '}
          suffixes to provide files for different screen densities
        </AppText>
        <Image style={styles.logo} />
        <ExternalLink href="https://reactnative.dev/docs/images">
          <AppText variant="t5" style={{ color: '#0a7ea4' }}>
            Learn more
          </AppText>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Light and dark mode components">
        <AppText>
          This template has light and dark mode support. The{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            useColorScheme()
          </AppText>{' '}
          hook lets you inspect what the user&apos;s current color scheme is, and so you can adjust
          UI colors accordingly.
        </AppText>
        <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
          <AppText variant="t5" style={{ color: '#0a7ea4' }}>
            Learn more
          </AppText>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Animations">
        <AppText>
          This template includes an example of an animated component. The{' '}
          <AppText variant="t5" style={{ fontWeight: '600' }}>
            components/HelloWave.tsx
          </AppText>{' '}
          component uses the powerful{' '}
          <AppText variant="t5" style={[styles.mono, { fontWeight: '600' }]}>
            react-native-reanimated
          </AppText>{' '}
          library to create a waving hand animation.
        </AppText>
        {Platform.select({
          ios: (
            <AppText>
              The{' '}
              <AppText variant="t5" style={{ fontWeight: '600' }}>
                components/ParallaxScrollView.tsx
              </AppText>{' '}
              component provides a parallax effect for the header image.
            </AppText>
          ),
        })}
      </Collapsible>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  titleText: {},
  logo: {
    width: 100,
    height: 100,
    alignSelf: 'center',
  },
  mono: {
    fontFamily: Platform.select({ ios: 'Courier', default: 'monospace' }),
  },
});
