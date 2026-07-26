import { Text } from "react-native";
import SettingsScreenShell from "../../components/SettingsScreenShell";

export default function Terms() {
  return (
    <SettingsScreenShell title="Terms & Privacy">
      <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 16, color: "#101828", marginBottom: 8 }}>
        Terms of Service
      </Text>
      <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 14, color: "#475467", lineHeight: 22, marginBottom: 20 }}>
        By using City to City you agree to book tickets responsibly, provide accurate passenger
        details, and follow agency boarding rules. Cancellations are allowed within the window shown
        at checkout.
      </Text>
      <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 16, color: "#101828", marginBottom: 8 }}>
        Privacy Policy
      </Text>
      <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 14, color: "#475467", lineHeight: 22 }}>
        We store your account, bookings, and payment preferences securely in Firebase. Guest users
        only see sample data. Logged-in users see their own bookings and notifications.
      </Text>
    </SettingsScreenShell>
  );
}
