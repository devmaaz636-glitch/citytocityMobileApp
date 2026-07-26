import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  StatusBar,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { getAuth, signOut } from "firebase/auth";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Typography } from "../../assets/typography";
import { Colors } from "../../assets/Color.js";

const GREEN = "#1CBF8E";
const GREEN_BG = "#E8F8F2";

function MenuRow({ icon, title, onPress, isLast }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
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
      <Text
        style={{ fontFamily: "Urbanist_600SemiBold" }}
        className="text-[15px] flex-1 text-[#101828]"
      >
        {title}
      </Text>
      <Ionicons name="chevron-forward" size={18} color="#D0D5DD" />
    </TouchableOpacity>
  );
}

export default function Profile() {
  const router = useRouter();
  const auth = getAuth();
  const [userEmail, setUserEmail] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [displayName, setDisplayName] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userEmail").then(setUserEmail);
    AsyncStorage.getItem("userProfileImage").then((uri) => {
      if (uri) setProfileImage(uri);
    });
    AsyncStorage.getItem("userName").then((name) => {
      if (name) setDisplayName(name);
    });
  }, []);

  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "G";
  const nameToShow = displayName ?? (userEmail ? userEmail.split("@")[0] : "Guest User");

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

  const menuItems = [
    { icon: "notifications-outline", title: "Notification", onPress: () => router.push("/notifications") },
    { icon: "settings-outline", title: "Setting", onPress: () => router.push("/settings/profilesetting") },
    { icon: "gift-outline", title: "Book and Earn", onPress: () => router.push("/settings/bookandearn") },
    { icon: "location-outline", title: "My Location", onPress: () => router.push("/settings/my-location") },
    { icon: "wallet-outline", title: "Wallet", onPress: () => router.push("/settings/wallet") },
    { icon: "call-outline", title: "Contact Number", onPress: () => router.push("/settings/contact-number") },
    { icon: "ticket-outline", title: "My Bookings", onPress: () => router.push("/booking") },
    { icon: "people-outline", title: "Referral And Earn", onPress: () => router.push("/settings/earnings") },
    { icon: "bookmark-outline", title: "Saved Agencies", onPress: () => router.push("/settings/saved-agencies") },
  ];

  const allRows = userEmail
    ? [...menuItems, { icon: "log-out-outline", title: "Logout", onPress: handleLogout }]
    : menuItems;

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
          Profile
        </Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Avatar */}
        <View className="items-center pt-2 pb-6">
          <View className="relative">
            <View
              className="w-24 h-24 rounded-full items-center justify-center overflow-hidden bg-[#F2F4F7]"
              style={{ borderWidth: 3, borderColor: "#FFFFFF", shadowColor: "#101828", shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 }}
            >
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
              ) : (
                <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 34, color: GREEN }}>
                  {userInitial}
                </Text>
              )}
            </View>
            {/* Online indicator */}
            <View
              className="absolute bottom-1 right-1 w-5 h-5 rounded-full items-center justify-center"
              style={{ backgroundColor: GREEN, borderWidth: 2.5, borderColor: "#FFFFFF" }}
            />
          </View>

          <Text
            style={{ fontFamily: "Urbanist_700Bold" }}
            className="text-[18px] text-[#101828] mt-3"
          >
            {nameToShow}
          </Text>
        </View>

        {/* Menu list */}
        <View className="px-5">
          <View className="bg-white rounded-2xl">
            {allRows.map((item, index) => (
              <MenuRow
                key={item.title}
                icon={item.icon}
                title={item.title}
                onPress={item.onPress}
                isLast={index === allRows.length - 1}
              />
            ))}
          </View>

          {!userEmail && (
            <TouchableOpacity
              onPress={() => router.push("/signin")}
              activeOpacity={0.85}
              style={{ backgroundColor: GREEN }}
              className="rounded-xl p-4 flex-row items-center justify-center mt-5"
            >
              <Ionicons name="log-in-outline" size={20} color="#FFFFFF" />
              <Text
                style={{ fontFamily: "Urbanist_600SemiBold" }}
                className="text-white text-[15px] ml-2"
              >
                Sign In
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

     
    </SafeAreaView>
  );
}