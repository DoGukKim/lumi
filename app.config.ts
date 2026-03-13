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
      supportsTablet: true,
      bundleIdentifier: 'com.oneforall.lumi',
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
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
      // @ts-expect-error -- adjustResize is valid at runtime but missing from Expo's type definitions
      softwareKeyboardLayoutMode: 'adjustResize',
      permissions: [
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.READ_MEDIA_VISUAL_USER_SELECTED',
        'android.permission.ACCESS_MEDIA_LOCATION',
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.READ_MEDIA_VIDEO',
        'android.permission.READ_MEDIA_AUDIO',
      ],
    },
    web: {
      output: 'static',
      favicon: './assets/images/favicon.png',
    },
    plugins: [
      './plugins/withLumiWidget',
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
      [
        'expo-media-library',
        {
          photosPermission: '루미가 기기의 사진에 접근하도록 허용해 주세요.',
          savePhotosPermission: '루미가 묵상 카드를 사진에 저장할 수 있도록 허용해 주세요.',
          isAccessMediaLocationEnabled: true,
        },
      ],
      'expo-secure-store',
      '@react-native-community/datetimepicker',
      'expo-localization',
      'expo-sqlite',
      'expo-font',
      'expo-image',
      'expo-sharing',
      'expo-web-browser',
    ],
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
