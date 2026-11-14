// import { StatusBar } from 'expo-status-bar';
// import { StyleSheet, Text, View } from 'react-native';

// export default function App() {
//   return (
//     <View style={styles.container}>
//       <Text>Open up App.js to start working on your app!</Text>
//       <StatusBar style="auto" />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
// });
import React, {useCallback, useEffect} from 'react';
import {View} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {useFonts} from 'expo-font';
import {Inter_400Regular} from '@expo-google-fonts/inter/400Regular';
import {Inter_500Medium} from '@expo-google-fonts/inter/500Medium';
import {Inter_600SemiBold} from '@expo-google-fonts/inter/600SemiBold';
import {Inter_700Bold} from '@expo-google-fonts/inter/700Bold';
import {Inter_800ExtraBold} from '@expo-google-fonts/inter/800ExtraBold';
import AppNavigation from './src/navigation/AppNavigation';
import {colors} from './src/utils/theme';
import {LanguageProvider} from './src/context/LanguageContext';
import {initNotifications} from './src/services/pushNotifications';
import {preloadInterstitial} from './src/services/interstitialAd';
import {logAppOpen} from './src/services/analytics';
import {initializeAds} from './src/services/mobileAds';

SplashScreen.preventAutoHideAsync ();

export default function App () {
  const [fontsLoaded] = useFonts ({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const onLayout = useCallback (
    async () => {
      if (fontsLoaded) await SplashScreen.hideAsync ();
    },
    [fontsLoaded]
  );

  useEffect (() => {
    logAppOpen ();
    initNotifications ().catch (() => {});
    initializeAds ();
    preloadInterstitial ();
  }, []);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <View style={{flex: 1, backgroundColor: colors.bg}} onLayout={onLayout}>
          <AppNavigation />
        </View>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}
