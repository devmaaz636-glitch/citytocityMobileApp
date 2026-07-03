import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { getAuth, signOut } from "firebase/auth";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Typography } from "../../assets/typography";
import { Colors } from "../../assets/Color.js";

export default function Profile() {
  const router = useRouter();
  const auth = getAuth();
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userEmail").then(setUserEmail);
  }, []);

  const userInitial = userEmail ? userEmail.charAt(0).toUpperCase() : "G";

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

  const menuItems = userEmail
    ? [
        {
          icon: "ticket",
          title: "My Bookings",
          subtitle: "View trip history",
          onPress: () => router.push("/booking"),
        },
        {
          icon: "card",
          title: "Payment Methods",
          subtitle: "Manage payment options",
          onPress: () => router.push("/settings/payment-methods"),
        },
        {
          icon: "location",
          title: "Saved Addresses",
          subtitle: "Pickup & drop-off locations",
          onPress: () => router.push("/settings/saved-addresses"),
        },
        {
          icon: "help-circle",
          title: "Help & Support",
          subtitle: "Get assistance",
          onPress: () => router.push("/settings/help-support"),
        },
        {
          icon: "person",
          title: "Edit Profile",
          subtitle: "Update your details",
          onPress: () => router.push("/settings/edit-profile"),
        },
      ]
    : [];

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="pt-6 pb-10 px-6 rounded-b-3xl" style={{ backgroundColor: Colors.ICON }}>
          <View className="items-center">
            <View className="w-20 h-20 rounded-full bg-white items-center justify-center mb-3">
              <Text
                style={{
                  fontFamily: "Urbanist_700Bold",
                  fontSize: 32,
                  color: Colors.ICON,
                }}
              >
                {userInitial}
              </Text>
            </View>
            <Text
              style={{
                fontFamily: "Urbanist_700Bold",
                fontSize: 22,
                color: "#FFFFFF",
              }}
            >
              {userEmail ? "Welcome Back!" : "Guest User"}
            </Text>
            {userEmail && (
              <Text
                style={{
                  fontFamily: "Urbanist_400Regular",
                  fontSize: 14,
                  color: "rgba(255,255,255,0.85)",
                  marginTop: 4,
                }}
              >
                {userEmail}
              </Text>
            )}
          </View>
        </View>

        <View className="px-6 pt-6 pb-8">
          {userEmail ? (
            <>
              <View className="flex-row justify-around bg-[#F9FAFB] rounded-2xl p-5 mb-6 border border-[#E4E7EC]">
                <View className="items-center">
                  <Text
                    style={{
                      fontFamily: "Urbanist_700Bold",
                      fontSize: 22,
                      color: Colors.ICON,
                    }}
                  >
                    3
                  </Text>
                  <Text style={Typography.label}>Trips</Text>
                </View>
                <View className="items-center">
                  <Text
                    style={{
                      fontFamily: "Urbanist_700Bold",
                      fontSize: 22,
                      color: Colors.ICON,
                    }}
                  >
                    2
                  </Text>
                  <Text style={Typography.label}>Upcoming</Text>
                </View>
                <View className="items-center">
                  <Text
                    style={{
                      fontFamily: "Urbanist_700Bold",
                      fontSize: 22,
                      color: Colors.ICON,
                    }}
                  >
                    6
                  </Text>
                  <Text style={Typography.label}>Agencies</Text>
                </View>
              </View>

              {menuItems.map((item) => (
                <TouchableOpacity
                  key={item.title}
                  className="bg-[#F9FAFB] rounded-xl p-4 flex-row items-center justify-between mb-3 border border-[#E4E7EC]"
                  onPress={item.onPress}
                  activeOpacity={0.85}
                >
                  <View className="flex-row items-center flex-1">
                    <Ionicons name={item.icon} size={24} color={Colors.ICON} />
                    <View className="ml-3 flex-1">
                      <Text
                        style={[
                          Typography.body,
                          { fontFamily: "Urbanist_600SemiBold" },
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={[Typography.label, { fontSize: 12, marginTop: 2 }]}>
                        {item.subtitle}
                      </Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color="#989898" />
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                onPress={handleLogout}
                className="bg-red-50 border-2 border-red-400 rounded-xl p-4 flex-row items-center justify-center mt-4"
                activeOpacity={0.85}
              >
                <Ionicons name="log-out" size={24} color="#ef4444" />
                <Text
                  style={{
                    fontFamily: "Urbanist_600SemiBold",
                    fontSize: 16,
                    color: "#ef4444",
                    marginLeft: 8,
                  }}
                >
                  Logout
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View className="bg-[#F9FAFB] rounded-2xl p-6 mb-6 items-center border border-[#E4E7EC]">
                <Ionicons name="bus" size={48} color={Colors.ICON} />
                <Text style={[Typography.screenTitle, { marginTop: 16, marginBottom: 8 }]}>
                  Join City to City
                </Text>
                <Text style={[Typography.label, { textAlign: "center" }]}>
                  Sign in to book journeys, track trips, and manage your profile.
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => router.push("/signup")}
                className="rounded-xl p-4 flex-row items-center justify-center mb-3"
                style={{ backgroundColor: Colors.ICON }}
                activeOpacity={0.85}
              >
                <Ionicons name="person-add" size={24} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: "Urbanist_600SemiBold",
                    fontSize: 16,
                    color: "#FFFFFF",
                    marginLeft: 8,
                  }}
                >
                  Create Account
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push("/signin")}
                className="border-2 rounded-xl p-4 flex-row items-center justify-center"
                style={{ borderColor: Colors.ICON }}
                activeOpacity={0.85}
              >
                <Ionicons name="log-in" size={24} color={Colors.ICON} />
                <Text
                  style={{
                    fontFamily: "Urbanist_600SemiBold",
                    fontSize: 16,
                    color: Colors.ICON,
                    marginLeft: 8,
                  }}
                >
                  Sign In
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
