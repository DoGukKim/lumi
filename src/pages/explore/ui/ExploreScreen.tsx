import { Image } from 'expo-image';
import { Platform, StyleSheet } from 'react-native';

import { useSemanticColor } from '@/shared';
import { AppText, Collapsible, ExternalLink, IconSymbol, ThemedView } from '@/shared/ui';
import { ParallaxScrollView } from '@/widgets/parallax-header';

export function ExploreScreen() {
  const colors = useSemanticColor();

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
        <AppText typography="h1" style={styles.titleText}>
          Explore
        </AppText>
      </ThemedView>
      <AppText>This app includes example code to help you get started.</AppText>
      <Collapsible title="File-based routing">
        <AppText>
          This app has two screens: <AppText typography="bodyBold">app/(tabs)/index.tsx</AppText>{' '}
          and <AppText typography="bodyBold">app/(tabs)/explore.tsx</AppText>
        </AppText>
        <AppText>
          The layout file in <AppText typography="bodyBold">app/(tabs)/_layout.tsx</AppText> sets up
          the tab navigator.
        </AppText>
        <ExternalLink href="https://docs.expo.dev/router/introduction">
          <AppText typography="body1" style={{ color: colors.link.default }}>
            Learn more
          </AppText>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Android, iOS, and web support">
        <AppText>
          You can open this project on Android, iOS, and the web. To open the web version, press{' '}
          <AppText typography="bodyBold">w</AppText> in the terminal running this project.
        </AppText>
      </Collapsible>
      <Collapsible title="Images">
        <AppText>
          For static images, you can use the <AppText typography="bodyBold">@2x</AppText> and{' '}
          <AppText typography="bodyBold">@3x</AppText> suffixes to provide files for different
          screen densities
        </AppText>
        <Image style={styles.logo} />
        <ExternalLink href="https://reactnative.dev/docs/images">
          <AppText typography="body1" style={{ color: colors.link.default }}>
            Learn more
          </AppText>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Light and dark mode components">
        <AppText>
          This template has light and dark mode support. The{' '}
          <AppText typography="bodyBold">useColorScheme()</AppText> hook lets you inspect what the
          user&apos;s current color scheme is, and so you can adjust UI colors accordingly.
        </AppText>
        <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
          <AppText typography="body1" style={{ color: colors.link.default }}>
            Learn more
          </AppText>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Animations">
        <AppText>
          This template includes an example of an animated component. The{' '}
          <AppText typography="bodyBold">components/HelloWave.tsx</AppText> component uses the
          powerful{' '}
          <AppText typography="bodyBold" style={styles.mono}>
            react-native-reanimated
          </AppText>{' '}
          library to create a waving hand animation.
        </AppText>
        {Platform.select({
          ios: (
            <AppText>
              The <AppText typography="bodyBold">components/ParallaxScrollView.tsx</AppText>{' '}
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
