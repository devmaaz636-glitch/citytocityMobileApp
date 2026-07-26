import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Switch,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAuth, signOut } from "firebase/auth";
import Ionicons from "@expo/vector-icons/Ionicons";

const GREEN = "#1CBF8E";
const GREEN_BG = "#E8F8F2";

function SectionLabel({ children }) {
  return (
    <Text
      style={{ fontFamily: "Urbanist_700Bold" }}
      className="text-[13px] text-[#98A2B3] px-1 mb-2 mt-6"
    >
      {children}
    </Text>
  );
}

function SettingRow({ icon, title, subtitle, onPress, isLast, right }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
      className={`flex-row items-center px-1 py-3.5 ${
        isLast ? "" : "border-b border-[#F0F2F5]"
      }`}
    >
      <View
        style={{ backgroundColor: GREEN_BG }}
        className="w-10 h-10 rounded-full items-center justify-center mr-3.5"
      >
        <Ionicons name={icon} size={19} color={GREEN} />
      </View>

      <View className="flex-1">
        <Text style={{ fontFamily: "Urbanist_600SemiBold" }} className="text-[15px] text-[#101828]">
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ fontFamily: "Urbanist_500Medium" }} className="text-[12px] text-[#98A2B3] mt-0.5">
            {subtitle}
          </Text>
        ) : null}
      </View>

      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color="#D0D5DD" />)}
    </TouchableOpacity>
  );
}

export default function ProfileSetting() {
  const router = useRouter();
  const auth = getAuth();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [biometric, setBiometric] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet([
      "settings:pushEnabled",
      "settings:emailEnabled",
      "settings:darkMode",
      "settings:biometric",
    ]).then((entries) => {
      entries.forEach(([key, value]) => {
        if (value === null) return;
        const parsed = value === "true";
        if (key === "settings:pushEnabled") setPushEnabled(parsed);
        if (key === "settings:emailEnabled") setEmailEnabled(parsed);
        if (key === "settings:darkMode") setDarkMode(parsed);
        if (key === "settings:biometric") setBiometric(parsed);
      });
    });
  }, []);

  const persist = (key, value) => AsyncStorage.setItem(key, String(value));

  const togglePush = (value) => {
    setPushEnabled(value);
    persist("settings:pushEnabled", value);
  };
  const toggleEmail = (value) => {
    setEmailEnabled(value);
    persist("settings:emailEnabled", value);
  };
  const toggleDarkMode = (value) => {
    setDarkMode(value);
    persist("settings:darkMode", value);
  };
  const toggleBiometric = (value) => {
    setBiometric(value);
    persist("settings:biometric", value);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "Delete Account",
      "This will permanently delete your account and all booking history. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            // Wire this up to your actual account-deletion flow
            Alert.alert("Account deletion requested");
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert("Confirm Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth);
            await AsyncStorage.removeItem("userEmail");
            router.replace("/signin");
          } catch {
            Alert.alert("Logout Error", "Error while logging out");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View className="flex-row items-center px-4 pt-1 pb-2">
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.8}
          style={{ backgroundColor: GREEN_BG }}
          className="w-11 h-11 rounded-full items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color={GREEN} />
        </TouchableOpacity>

        <Text
          style={{ fontFamily: "Urbanist_700Bold" }}
          className="text-[18px] text-[#101828] flex-1 text-center mr-11"
        >
          Settings
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View className="px-5">
          {/* Account */}
          <SectionLabel>ACCOUNT</SectionLabel>
          <View className="bg-white rounded-2xl">
            <SettingRow
              icon="person-outline"
              title="Edit Profile"
              subtitle="Name, photo and personal details"
              onPress={() => router.push("/settings/edit-profile")}
            />
            <SettingRow
              icon="lock-closed-outline"
              title="Change Password"
              subtitle="Update your account password"
              onPress={() => router.push("/settings/change-password")}
            />
            <SettingRow
              icon="call-outline"
              title="Contact Number"
              subtitle="Manage your phone number"
              onPress={() => router.push("/settings/contact-number")}
              isLast
            />
          </View>

          {/* Notifications */}
          <SectionLabel>NOTIFICATIONS</SectionLabel>
          <View className="bg-white rounded-2xl">
            <SettingRow
              icon="notifications-outline"
              title="Push Notifications"
              subtitle="Trip reminders and booking updates"
              right={
                <Switch
                  value={pushEnabled}
                  onValueChange={togglePush}
                  trackColor={{ false: "#E4E7EC", true: GREEN }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <SettingRow
              icon="mail-outline"
              title="Email Notifications"
              subtitle="Receipts and promotional offers"
              right={
                <Switch
                  value={emailEnabled}
                  onValueChange={toggleEmail}
                  trackColor={{ false: "#E4E7EC", true: GREEN }}
                  thumbColor="#FFFFFF"
                />
              }
              isLast
            />
          </View>

          {/* Preferences */}
          <SectionLabel>PREFERENCES</SectionLabel>
          <View className="bg-white rounded-2xl">
            <SettingRow
              icon="moon-outline"
              title="Dark Mode"
              subtitle="Switch app appearance"
              right={
                <Switch
                  value={darkMode}
                  onValueChange={toggleDarkMode}
                  trackColor={{ false: "#E4E7EC", true: GREEN }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <SettingRow
              icon="finger-print-outline"
              title="Biometric Login"
              subtitle="Use Face ID / fingerprint to sign in"
              right={
                <Switch
                  value={biometric}
                  onValueChange={toggleBiometric}
                  trackColor={{ false: "#E4E7EC", true: GREEN }}
                  thumbColor="#FFFFFF"
                />
              }
            />
            <SettingRow
              icon="language-outline"
              title="Language"
              subtitle="English (US)"
              onPress={() => router.push("/settings/language")}
              isLast
            />
          </View>

          {/* Support */}
          <SectionLabel>SUPPORT</SectionLabel>
          <View className="bg-white rounded-2xl">
            <SettingRow
              icon="help-circle-outline"
              title="Help & Support"
              subtitle="FAQs and contact support"
              onPress={() => router.push("/settings/help-support")}
            />
            <SettingRow
              icon="document-text-outline"
              title="Terms & Privacy Policy"
              onPress={() => router.push("/settings/terms")}
            />
            <SettingRow
              icon="information-circle-outline"
              title="About App"
              subtitle="Version 1.0.0"
              onPress={() => router.push("/settings/about")}
              isLast
            />
          </View>

          {/* Danger zone */}
          <SectionLabel>ACCOUNT ACTIONS</SectionLabel>
          <View className="bg-white rounded-2xl">
            <SettingRow icon="log-out-outline" title="Logout" onPress={handleLogout} />
            <SettingRow
              icon="trash-outline"
              title="Delete Account"
              onPress={handleDeleteAccount}
              isLast
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}