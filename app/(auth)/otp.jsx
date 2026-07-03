import { useRef, useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import OtpInput from "../../components/OtpInput";
import { Typography } from "../../assets/typography";
import { Colors } from "../../assets/Color.js";
import {
  createAndStoreOtp,
  verifyStoredOtp,
  showDemoOtpAlert,
  consumePendingAutofillCode,
} from "../../utils/otpService";

const OTP_LENGTH = 4;

export default function Otp() {
  const router = useRouter();
  const { email } = useLocalSearchParams();
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [autoFillCode, setAutoFillCode] = useState(null);
  const verifyingRef = useRef(false);

  useEffect(() => {
    const code = consumePendingAutofillCode();
    if (code) setAutoFillCode(code);
  }, []);

  const handleVerify = useCallback(
    async (codeFromAutofill) => {
      const code = codeFromAutofill || otp.join("");
      if (code.length < OTP_LENGTH) {
        Alert.alert("Invalid OTP", "Please enter the complete 4-digit code.");
        return;
      }

      if (!email) {
        Alert.alert("Error", "Email missing. Please sign up again.");
        return;
      }

      if (verifyingRef.current) return;
      verifyingRef.current = true;
      setLoading(true);

      const result = await verifyStoredOtp(email, code);
      setLoading(false);
      verifyingRef.current = false;

      if (!result.valid) {
        Alert.alert("Verification Failed", result.reason);
        return;
      }

      router.push({ pathname: "/otp-confirmation", params: { email } });
    },
    [otp, email, router]
  );

  const handleResend = async () => {
    if (!email) return;

    try {
      setLoading(true);
      const code = await createAndStoreOtp(email, OTP_LENGTH);
      showDemoOtpAlert({ code, destination: email, method: "email" });
      setAutoFillCode(code);
      setOtp(code.split(""));
    } catch {
      Alert.alert("Error", "Could not resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <TouchableOpacity
        className="px-4 pt-2"
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <Ionicons name="arrow-back" size={28} color="#344054" />
      </TouchableOpacity>

      <View className="flex-1 px-6 pt-8">
        <View className="items-center mb-8">
          <View
            style={{ backgroundColor: Colors.ICON_BG }}
            className="p-5 rounded-full mb-6"
          >
            <Ionicons name="mail-open" size={48} color={Colors.ICON} />
          </View>
          <Text style={[Typography.screenTitle, { textAlign: "center", marginBottom: 8 }]}>
            Verify Your Email
          </Text>
          <Text style={[Typography.label, { textAlign: "center" }]}>
            We sent a 4-digit code to
          </Text>
          <Text
            style={{
              fontFamily: "Urbanist_600SemiBold",
              fontSize: 14,
              color: Colors.ICON,
              marginTop: 4,
            }}
          >
            {email || "your email"}
          </Text>
        </View>

        <OtpInput
          length={OTP_LENGTH}
          value={otp}
          onChange={setOtp}
          onComplete={handleVerify}
          autoFillCode={autoFillCode}
          boxStyle={{
            width: 64,
            height: 56,
            borderWidth: 2,
            borderRadius: 12,
            fontSize: 20,
            backgroundColor: "#F9FAFB",
          }}
        />

        <TouchableOpacity
          onPress={() => handleVerify()}
          disabled={loading}
          className="py-4 mt-8 rounded-2xl flex-row items-center justify-center mb-4"
          style={{ backgroundColor: Colors.ICON, opacity: loading ? 0.7 : 1 }}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: "Urbanist_600SemiBold",
                  fontSize: 16,
                  color: "#FFFFFF",
                  marginLeft: 8,
                }}
              >
                Verify OTP
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-row items-center justify-center"
          onPress={handleResend}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Text style={Typography.label}>Did not receive code? </Text>
          <Text style={[Typography.seeAll, { fontSize: 14, color: Colors.ICON }]}>
            Resend
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
