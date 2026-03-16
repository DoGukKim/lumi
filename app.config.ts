import type { ConfigContext, ExpoConfig } from 'expo/config';

function defineConfig({ config }: ConfigContext): ExpoConfig {
  return {
    ...config,
    name: 'Lumi',
    slug: 'lumi',
    version: '0.1.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: 'lumi',
    userInterfaceStyle: 'automatic',
    ios: {
      bundleIdentifier: 'com.oneforall.lumi',
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
        CFBundleAllowMixedLocalizations: true,
      },
    },
    android: {
      package: 'com.oneforall.lumi',
      googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/images/android-icon-foreground.png',
        backgroundImage: './assets/images/android-icon-background.png',
        monochromeImage: './assets/images/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      softwareKeyboardLayoutMode: 'resize',
      permissions: [],
    },
    plugins: [
      // './plugins/withLumiWidget'(MVP 단계에서는 제외),
      'expo-router',
      [
        'expo-splash-screen',
        {
          image: './assets/images/splash-icon.png',
          imageWidth: 200,
          resizeMode: 'contain',
          backgroundColor: '#FFF8F2',
          dark: {
            backgroundColor: '#1A1A1A',
          },
        },
      ],
      [
        'expo-notifications',
        {
          icon: './assets/images/icon.png',
          color: '#ffffff',
        },
      ],
      'expo-secure-store',
      'expo-localization',
      'expo-sqlite',
      'expo-font',
      'expo-image',
      'expo-web-browser',
    ],
    locales: {
      ko: './languages/ko.json',
      en: './languages/en.json',
    },
    experiments: {
      typedRoutes: true,
      reactCompiler: true,
    },
    extra: {
      router: {},
      eas: {
        projectId: '16b63a30-b2d4-48f1-a354-dc57d6d56de4',
      },
    },
    owner: 'makeroneforall',
  };
}

export default defineConfig;
