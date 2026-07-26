import { useEffect, useState } from "react";
import { TextInput, TouchableOpacity, Text, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, getDocs, query, where, updateDoc, doc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import SettingsScreenShell, { InfoCard, GREEN } from "../../components/SettingsScreenShell";
import { useAuthSession } from "../../hooks/useAuthSession";

export default function ContactNumber() {
  const { userEmail, isLoggedIn } = useAuthSession();
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      setPhone("+92 300 0000000");
      return;
    }
    AsyncStorage.getItem("userPhone").then((p) => {
      if (p) setPhone(p);
    });
  }, [isLoggedIn]);

  const save = async () => {
    if (!isLoggedIn || !userEmail) {
      Alert.alert("Sign in required", "Sign in to save your contact number.");
      return;
    }
    try {
      setSaving(true);
      await AsyncStorage.setItem("userPhone", phone);
      const q = query(collection(db, "users"), where("email", "==", userEmail));
      const snap = await getDocs(q);
      if (!snap.empty) {
        await updateDoc(doc(db, "users", snap.docs[0].id), {
          phoneNumber: phone,
          updatedAt: new Date().toISOString(),
        });
      }
      Alert.alert("Saved", "Contact number updated.");
    } catch {
      Alert.alert("Error", "Could not save contact number.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsScreenShell
      title="Contact Number"
      guestHint={isLoggedIn ? null : "Guest preview · sample number shown"}
    >
      <InfoCard label="Phone number" value={phone} />
      {isLoggedIn ? (
        <>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+92 3XX XXXXXXX"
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
          <TouchableOpacity
            onPress={save}
            disabled={saving}
            activeOpacity={0.9}
            style={{
              backgroundColor: GREEN,
              borderRadius: 14,
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ fontFamily: "Urbanist_700Bold", color: "#FFF" }}>
              {saving ? "Saving…" : "Save number"}
            </Text>
          </TouchableOpacity>
        </>
      ) : null}
    </SettingsScreenShell>
  );
}
