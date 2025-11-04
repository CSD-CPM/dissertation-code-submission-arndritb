import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.citycollege.collaborativelearning',
  appName: 'collaborative-learning-app',
  webDir: 'dist/collaborative-learning-app/browser',
  bundledWebRuntime: false,
  server: {
    allowNavigation: ['10.0.2.2:*', '192.168.1.8:*', 'localhost:*'],
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
  },
};

export default config;
