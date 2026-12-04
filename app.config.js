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
          // R8 strips Room's generated *_Impl classes, which are loaded by
          // reflection. WorkManager (pulled in by Firebase/AdMob) then crashes
          // on launch: "Failed to create an instance of
          // androidx.work.impl.WorkDatabase". Keep them.
          extraProguardRules: [
            '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
            '-keep class androidx.work.impl.WorkDatabase_Impl { *; }',
            '-keep class androidx.work.** { *; }',
            '-keep class androidx.room.** { *; }',
            '-dontwarn androidx.room.paging.**',
          ].join('\n'),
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
