import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.ionic.starter',
  appName: 'fuzzy-craft-app',
  webDir: 'www',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    Camera: {
      permissions: ['photos', 'camera'],
    },
  },
};

export default config;
