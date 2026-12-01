import type { ConfigContext, ExpoConfig } from 'expo/config';

// PENDENTE DE CONFIRMAÇÃO: o identificador nas lojas (bundleIdentifier e package) ainda não foi
// aprovado. Trocar depois da primeira publicação exige um aplicativo novo nas lojas.
const IDENTIFICADOR_DO_APP = 'br.com.visus.vector';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Vector',
  slug: 'vector-app',
  version: '0.1.0',
  platforms: ['ios', 'android'],
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'vector',
  userInterfaceStyle: 'automatic',
  ios: {
    icon: './assets/expo.icon',
    bundleIdentifier: IDENTIFICADOR_DO_APP,
    supportsTablet: false,
  },
  android: {
    package: IDENTIFICADOR_DO_APP,
    adaptiveIcon: {
      backgroundColor: '#E6F4FE',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#208AEF',
        image: './assets/images/splash-icon.png',
        imageWidth: 76,
      },
    ],
    'expo-secure-store',
    [
      'expo-local-authentication',
      {
        faceIDPermission:
          'O Vector usa o Face ID para proteger o acesso aos seus dados de saúde e da clínica.',
      },
    ],
    'expo-notifications',
    '@sentry/react-native',
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
});
