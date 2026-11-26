const { withAndroidManifest, AndroidConfig } = require('expo/config-plugins');

const KEYS = {
  'com.google.firebase.messaging.default_notification_channel_id': 'android:value',
  'com.google.firebase.messaging.default_notification_color': 'android:resource',
  'com.google.firebase.messaging.default_notification_icon': 'android:resource',
};

function attrFor(name) {
  if (KEYS[name]) return KEYS[name];
  if (name.startsWith('com.google.android.gms.ads.')) return 'android:value';
  return null;
}

module.exports = function withManifestConflictFix(config) {
  return withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults;
    manifest.manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
    for (const item of app['meta-data'] || []) {
      const attr = attrFor(item.$['android:name'] || '');
      if (!attr) continue;
      const existing = (item.$['tools:replace'] || '').split(',').filter(Boolean);
      if (!existing.includes(attr)) existing.push(attr);
      item.$['tools:replace'] = existing.join(',');
    }
    return cfg;
  });
};
