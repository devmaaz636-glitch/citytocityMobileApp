import { useState } from "react";
import { TextInput, TouchableOpacity, Text, Alert } from "react-native";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { auth } from "../../config/firebaseConfig";
import SettingsScreenShell, { GREEN } from "../../components/SettingsScreenShell";
import { useAuthSession } from "../../hooks/useAuthSession";
import { useRouter } from "expo-router";

export default function ChangePassword() {
  const router = useRouter();
  const { isLoggedIn, userEmail } = useAuthSession();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!isLoggedIn) {
      Alert.alert("Sign in required", "Sign in to change your password.", [
        { text: "Cancel", style: "cancel" },
        { text: "Sign in", onPress: () => router.push("/signin") },
      ]);
      return;
    }
    if (!current || !next || next !== confirm) {
      Alert.alert("Invalid", "Fill all fields and make sure new passwords match.");
      return;
    }
    if (next.length < 6) {
      Alert.alert("Too short", "Password must be at least 6 characters.");
      return;
    }
    try {
      setSaving(true);
      const user = auth.currentUser;
      if (!user || !userEmail) throw new Error("Not authenticated");
      const cred = EmailAuthProvider.credential(userEmail, current);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, next);
      Alert.alert("Success", "Password updated.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (e) {
      Alert.alert("Error", e?.message || "Could not update password.");
    } finally {
      setSaving(false);
    }
  };

  const Field = ({ value, onChange, placeholder }) => (
    <TextInput
      value={value}
      onChangeText={onChange}
      secureTextEntry
      placeholder={placeholder}
      style={{
        borderWidth: 1,
        borderColor: "#E4E7EC",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontFamily: "Urbanist_400Regular",
        marginBottom: 12,
        color: "#101828",
      }}
    />
  );

  return (
    <SettingsScreenShell
      title="Change Password"
      guestHint={isLoggedIn ? null : "Guest preview · sign in to change password"}
    >
      <Field value={current} onChange={setCurrent} placeholder="Current password" />
      <Field value={next} onChange={setNext} placeholder="New password" />
      <Field value={confirm} onChange={setConfirm} placeholder="Confirm new password" />
      <TouchableOpacity
        onPress={save}
        disabled={saving}
        activeOpacity={0.9}
        style={{ backgroundColor: GREEN, borderRadius: 14, paddingVertical: 14, alignItems: "center" }}
      >
        <Text style={{ fontFamily: "Urbanist_700Bold", color: "#FFF" }}>
          {saving ? "Updating…" : "Update password"}
        </Text>
      </TouchableOpacity>
    </SettingsScreenShell>
  );
}
