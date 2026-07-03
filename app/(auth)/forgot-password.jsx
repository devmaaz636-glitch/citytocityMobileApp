import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import AuthCarHeader from "../../components/AuthCarHeader";
import { Colors } from "../../assets/Color.js";
import { Typography } from "../../assets/typography";
import {
  createAndStoreOtp,
  maskPhoneNumber,
  normalizePhone,
  showDemoOtpAlert,
} from "../../utils/otpService";

export default function ForgotPassword() {
  const router = useRouter();
  const [contactMethod, setContactMethod] = useState("whatsapp");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [showNumber, setShowNumber] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleGetOtp = async () => {
    const trimmed = phoneNumber.trim();
    const normalized = normalizePhone(trimmed);

    if (normalized.length < 10) {
      Alert.alert("Invalid Number", "Please enter a valid phone or WhatsApp number.");
      return;
    }

    try {
      setLoading(true);
      const code = await createAndStoreOtp(normalized, 4);
      showDemoOtpAlert({
        code,
        destination: trimmed,
        method: contactMethod,
      });

      router.push({
        pathname: "/forgot-password-otp",
        params: {
          phone: normalized,
          maskedPhone: maskPhoneNumber(trimmed),
          method: contactMethod,
        },
      });
    } catch {
      Alert.alert("Error", "Could not send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const ContactOption = ({ label, value }) => {
    const selected = contactMethod === value;

    return (
      <TouchableOpacity
        className="flex-row items-center mr-8"
        onPress={() => setContactMethod(value)}
        activeOpacity={0.7}
      >
        <View
          className="w-5 h-5 rounded items-center justify-center mr-2"
          style={{
            backgroundColor: selected ? Colors.ICON : "#FFFFFF",
            borderWidth: selected ? 0 : 1.5,
            borderColor: "#D0D5DD",
          }}
        >
          {selected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
        </View>
        <Text style={[Typography.body, { fontSize: 13 }]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-6 pt-6 flex-1">
          <AuthCarHeader />

          <Text
            style={[
              Typography.screenTitle,
              { fontSize: 28, fontFamily: "Urbanist_700Bold", marginBottom: 8 },
            ]}
          >
            OTP
          </Text>
          <Text style={[Typography.label, { lineHeight: 20, marginBottom: 24 }]}>
            Please enter phone or Whatsapp number to get OTP 4 digit code
          </Text>

          <View className="flex-row items-center mb-6">
            <ContactOption label="Phone Number" value="phone" />
            <ContactOption label="WhatsApp Number" value="whatsapp" />
          </View>

          <Text style={[Typography.body, { marginBottom: 8 }]}>
            {contactMethod === "whatsapp" ? "WhatsApp Number" : "Phone Number"}
          </Text>

          <View className="flex-row items-center border border-[#E4E7EC] rounded-2xl px-4 mb-6 bg-[#F9FAFB]">
            <TextInput
              style={{
                flex: 1,
                fontFamily: "Urbanist_400Regular",
                fontSize: 14,
                color: "#344054",
                paddingVertical: 16,
              }}
              placeholder="+92 323 1234556"
              placeholderTextColor="#98A2B3"
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              secureTextEntry={!showNumber}
            />
            <TouchableOpacity onPress={() => setShowNumber(!showNumber)}>
              <Ionicons
                name={showNumber ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#98A2B3"
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View className="px-6 pb-10">
        <TouchableOpacity
          onPress={handleGetOtp}
          disabled={loading}
          className="py-4 rounded-2xl items-center justify-center"
          style={{ backgroundColor: Colors.ICON, opacity: loading ? 0.7 : 1 }}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text
              style={{
                fontFamily: "Urbanist_600SemiBold",
                fontSize: 16,
                color: "#FFFFFF",
              }}
            >
              Get OTP
            </Text>
          )}
        </TouchableOpacity>

        <View className="items-center mt-8">
          <View
            className="w-32 h-1.5 rounded-full"
            style={{ backgroundColor: "#344054D9" }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
