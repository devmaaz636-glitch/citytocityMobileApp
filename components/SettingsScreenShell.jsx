import { View, Text, ScrollView, TouchableOpacity, StatusBar, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

const GREEN = "#1CBF8E";
const GREEN_BG = "#E8F8F2";

export default function SettingsScreenShell({ title, children, guestHint }) {
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#FFFFFF" }}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 16,
            paddingTop: Platform.OS === "android" ? 8 : 4,
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: GREEN_BG,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="arrow-back" size={20} color={GREEN} />
          </TouchableOpacity>
          <Text
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: "Urbanist_700Bold",
              fontSize: 18,
              color: "#101828",
              marginRight: 44,
            }}
          >
            {title}
          </Text>
        </View>
      </SafeAreaView>

      {guestHint ? (
        <Text
          style={{
            fontFamily: "Urbanist_400Regular",
            fontSize: 12,
            color: "#98A2B3",
            paddingHorizontal: 16,
            marginBottom: 8,
          }}
        >
          {guestHint}
        </Text>
      ) : null}

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}>
        {children}
      </ScrollView>
    </View>
  );
}

export function InfoCard({ label, value }) {
  return (
    <View
      style={{
        backgroundColor: "#F9FAFB",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E4E7EC",
        padding: 16,
        marginBottom: 12,
      }}
    >
      <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 12, color: "#98A2B3" }}>{label}</Text>
      <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 16, color: "#101828", marginTop: 4 }}>
        {value || "—"}
      </Text>
    </View>
  );
}

export { GREEN, GREEN_BG };
