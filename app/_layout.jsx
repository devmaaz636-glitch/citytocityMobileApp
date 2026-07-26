import { Stack } from "expo-router";
import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Urbanist_400Regular,
  Urbanist_600SemiBold,
  Urbanist_700Bold,
} from "@expo-google-fonts/urbanist";
import QueryProvider from "../providers/QueryProvider";
import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({
    Urbanist_400Regular,
    Urbanist_600SemiBold,
    Urbanist_700Bold,
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <QueryProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />

        <Stack.Screen name="settings/edit-profile" />
        <Stack.Screen name="settings/payment-methods" />
        <Stack.Screen name="settings/saved-addresses" />
        <Stack.Screen name="settings/help-support" />
        <Stack.Screen name="settings/bookandearn" />
        <Stack.Screen name="settings/earnings" />
        <Stack.Screen name="settings/profilesetting" />
        <Stack.Screen name="settings/my-location" />
        <Stack.Screen name="settings/wallet" />
        <Stack.Screen name="settings/contact-number" />
        <Stack.Screen name="settings/saved-agencies" />
        <Stack.Screen name="settings/change-password" />
        <Stack.Screen name="settings/language" />
        <Stack.Screen name="settings/terms" />
        <Stack.Screen name="settings/about" />

        <Stack.Screen name="agency/[id]" />
        <Stack.Screen name="agency/seats" />
        <Stack.Screen name="agency/mybookingdetails" />
        <Stack.Screen name="agency/paymentmethod" />
        <Stack.Screen name="agency/finalseatbook" />
      </Stack>
    </QueryProvider>
  );
}
