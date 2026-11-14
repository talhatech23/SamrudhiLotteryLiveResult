import React, { useEffect, useRef } from "react";
import {
  NavigationContainer,
  DefaultTheme,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import CheckScreen from "../screens/CheckScreen";
import ResultsScreen from "../screens/ResultsScreen";
import TicketsScreen from "../screens/TicketsScreen";
import PrizeDetailScreen from "../screens/PrizeDetailScreen";
import AboutScreen from "../screens/AboutScreen";
import PrivacyScreen from "../screens/PrivacyScreen";
import ContactScreen from "../screens/ContactScreen";
import NotificationsScreen from "../screens/NotificationsScreen";
import { colors } from "../utils/theme";
import { fetchResultById } from "../services/lotteryApi";
import { Notifications, getResultIdFromResponse } from "../services/pushNotifications";
import { logAnalyticsEvent, logScreenView } from "../services/analytics";

export const navigationRef = createNavigationContainerRef();

async function openResultFromNotification(resultId) {
  if (!resultId) return;
  try {
    const result = await fetchResultById(resultId);
    if (result && navigationRef.isReady()) {
      logAnalyticsEvent("push_notification_open", { result_id: String(resultId) });
      navigationRef.navigate("PrizeDetail", { result });
    }
  } catch {
    // if the fetch fails, do nothing — user is already in the app
  }
}

// Handles both a tap while the app is running (listener) and a tap that
// launched the app from a killed state (last response, checked once).
function useNotificationTapNavigation() {
  useEffect(() => {
    if (!Notifications) return;

    Notifications.getLastNotificationResponseAsync().then((response) => {
      const resultId = getResultIdFromResponse(response);
      if (resultId) openResultFromNotification(resultId);
    });

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      openResultFromNotification(getResultIdFromResponse(response));
    });
    return () => subscription.remove();
  }, []);
}

// No bottom tabs: Home is the hub (live result + quick-action tiles) and
// every other screen is pushed on top of it.
const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    primary: colors.primary,
  },
};

export default function AppNavigation() {
  useNotificationTapNavigation();
  const routeNameRef = useRef();

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navTheme}
      onReady={() => {
        routeNameRef.current = navigationRef.getCurrentRoute()?.name;
        logScreenView(routeNameRef.current);
      }}
      onStateChange={() => {
        const previousRouteName = routeNameRef.current;
        const currentRouteName = navigationRef.getCurrentRoute()?.name;

        if (currentRouteName && previousRouteName !== currentRouteName) {
          routeNameRef.current = currentRouteName;
          logScreenView(currentRouteName);
        }
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Check" component={CheckScreen} />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="Tickets" component={TicketsScreen} />
        <Stack.Screen name="PrizeDetail" component={PrizeDetailScreen} />
        <Stack.Screen name="About" component={AboutScreen} />
        <Stack.Screen name="Privacy" component={PrivacyScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}