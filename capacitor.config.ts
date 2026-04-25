import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.studioofthree.paintsort',
  appName: 'PaintSort',
  webDir: 'dist',
  backgroundColor: '#c9a878',
  ios: {
    contentInset: 'always',
    backgroundColor: '#c9a878',
    scrollEnabled: false,
    limitsNavigationsToAppBoundDomains: true,
  },
  android: {
    backgroundColor: '#c9a878',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1000,
      launchAutoHide: true,
      launchFadeOutDuration: 300,
      backgroundColor: '#c9a878',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#c9a878',
      overlaysWebView: false,
    },
    Preferences: {
      group: 'paintsort',
    },
    Keyboard: {
      resize: 'none',
    },
  },
};

export default config;
