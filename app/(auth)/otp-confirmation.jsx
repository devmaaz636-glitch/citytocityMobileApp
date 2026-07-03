import { View, Text, TouchableOpacity, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Animatable from "react-native-animatable";
import { Typography } from "../../assets/typography";
import { Colors } from "../../assets/Color.js";

export default function OtpConfirmation() {
  const router = useRouter();
  const { email } = useLocalSearchParams();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="flex-1 items-center justify-center px-8">
        <Animatable.View
          animation="bounceIn"
          duration={1200}
          style={{ backgroundColor: Colors.ICON_BG }}
          className="p-8 rounded-full mb-8"
        >
          <Ionicons name="checkmark-circle" size={100} color={Colors.ICON} />
        </Animatable.View>

        <Text style={[Typography.screenTitle, { fontSize: 28, marginBottom: 12 }]}>
          Verified!
        </Text>
        <Text style={[Typography.label, { textAlign: "center", lineHeight: 22, marginBottom: 8 }]}>
          Your email has been successfully verified.
        </Text>
        {email && (
          <Text
            style={{
              fontFamily: "Urbanist_600SemiBold",
              fontSize: 14,
              color: Colors.ICON,
              marginBottom: 40,
            }}
          >
            {email}
          </Text>
        )}

        <TouchableOpacity
          onPress={() => router.replace("/signin")}
          className="w-full py-4 rounded-2xl flex-row items-center justify-center"
          style={{ backgroundColor: Colors.ICON }}
          activeOpacity={0.85}
        >
          <Ionicons name="log-in" size={22} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Urbanist_600SemiBold",
              fontSize: 16,
              color: "#FFFFFF",
              marginLeft: 8,
            }}
          >
            Continue to Sign In
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
