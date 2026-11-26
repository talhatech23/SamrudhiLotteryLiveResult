const fs = require('fs');
const adMob = require('./src/constants/adMobValues');

const defaultGoogleServicesFile = './google-services.json';
const defaultGoogleServiceInfoFile = './GoogleService-Info.plist';
const googleServicesFile =
  process.env.GOOGLE_SERVICES_FILE ||
  (fs.existsSync(defaultGoogleServicesFile) ? defaultGoogleServicesFile : undefined);
const googleServiceInfoFile =
  process.env.GOOGLE_SERVICE_INFO_FILE ||
  (fs.existsSync(defaultGoogleServiceInfoFile) ? defaultGoogleServiceInfoFile : undefined);

module.exports = ({ config }) => ({
  ...config,
  ios: {
    ...(config.ios || {}),
    ...(googleServiceInfoFile ? { googleServicesFile: googleServiceInfoFile } : {}),
  },
  android: {
    ...(config.android || {}),
    ...(googleServicesFile ? { googleServicesFile } : {}),
  },
  extra: {
    ...(config.extra || {}),
    pushTokenRegistrationUrl: process.env.EXPO_PUBLIC_PUSH_TOKEN_REGISTRATION_URL,
  },
  plugins: [
    './plugins/withManifestConflictFix',
    ...(config.plugins || []),
    [
      'expo-build-properties',
      {
        android: {
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
        },
      },
    ],
    '@react-native-firebase/app',
    '@react-native-firebase/analytics',
    '@react-native-firebase/auth',
    '@react-native-firebase/messaging',
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: adMob.ANDROID_APP_ID,
        iosAppId: adMob.IOS_APP_ID,
      },
    ],
  ],
});
