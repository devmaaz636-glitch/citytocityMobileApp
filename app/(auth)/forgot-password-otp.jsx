import { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import AuthCarHeader from "../../components/AuthCarHeader";
import OtpInput from "../../components/OtpInput";
import { Colors } from "../../assets/Color.js";
import { Typography } from "../../assets/typography";
import {
  createAndStoreOtp,
  verifyStoredOtp,
  showDemoOtpAlert,
  consumePendingAutofillCode,
} from "../../utils/otpService";

const OTP_LENGTH = 4;

export default function ForgotPasswordOtp() {
  const router = useRouter();
  const { maskedPhone, phone, method } = useLocalSearchParams();
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [autoFillCode, setAutoFillCode] = useState(null);
  const verifyingRef = useRef(false);

  useEffect(() => {
    const code = consumePendingAutofillCode();
    if (code) setAutoFillCode(code);
  }, []);

  const handleConfirm = useCallback(
    async (codeFromAutofill) => {
      const code = codeFromAutofill || otp.join("");
      if (code.length < OTP_LENGTH) {
        Alert.alert("Invalid OTP", "Please enter the complete 4-digit code.");
        return;
      }

      if (!phone) {
        Alert.alert("Error", "Phone number missing. Go back and try again.");
        return;
      }

      if (verifyingRef.current) return;
      verifyingRef.current = true;
      setLoading(true);

      const result = await verifyStoredOtp(phone, code);
      setLoading(false);
      verifyingRef.current = false;

      if (!result.valid) {
        Alert.alert("Verification Failed", result.reason);
        return;
      }

      Alert.alert(
        "Verified",
        "Your OTP has been verified. You can now reset your password.",
        [{ text: "Continue", onPress: () => router.replace("/signin") }]
      );
    },
    [otp, phone, router]
  );

  const handleResend = async () => {
    if (!phone) return;

    try {
      setLoading(true);
      const code = await createAndStoreOtp(phone, OTP_LENGTH);
      showDemoOtpAlert({
        code,
        destination: maskedPhone || phone,
        method: method || "phone",
      });
      setAutoFillCode(code);
      setOtp(code.split(""));
    } catch {
      Alert.alert("Error", "Could not resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const displayPhone = maskedPhone || phone || "+92344***********23";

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
          <Text style={[Typography.label, { lineHeight: 20, marginBottom: 32 }]}>
            Please enter the OTP 4 digit code we have sent to {displayPhone}
          </Text>

          <OtpInput
            length={OTP_LENGTH}
            value={otp}
            onChange={setOtp}
            onComplete={handleConfirm}
            autoFillCode={autoFillCode}
          />

          <TouchableOpacity
            className="flex-row items-center justify-center mb-6 mt-8"
            onPress={handleResend}
            disabled={loading}
            activeOpacity={0.7}
          >
            <Text style={Typography.label}>Did not get OTP, </Text>
            <Text
              style={{
                fontFamily: "Urbanist_600SemiBold",
                fontSize: 14,
                color: Colors.ICON,
              }}
            >
              Resend Me
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View className="px-6 pb-10">
        <TouchableOpacity
          onPress={() => handleConfirm()}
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
              Confirm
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
