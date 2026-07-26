import { useEffect, useState } from "react";
import { TouchableOpacity, Text, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SettingsScreenShell, { GREEN } from "../../components/SettingsScreenShell";
import { useAuthSession } from "../../hooks/useAuthSession";

const LANGUAGES = [
  { id: "en", label: "English" },
  { id: "ur", label: "Urdu" },
];

export default function Language() {
  const { isLoggedIn } = useAuthSession();
  const [selected, setSelected] = useState("en");

  useEffect(() => {
    AsyncStorage.getItem("settings:language").then((v) => {
      if (v) setSelected(v);
    });
  }, []);

  const pick = async (id) => {
    setSelected(id);
    await AsyncStorage.setItem("settings:language", id);
    if (!isLoggedIn) {
      Alert.alert("Saved locally", "Sign in to sync language preference across devices.");
    }
  };

  return (
    <SettingsScreenShell
      title="Language"
      guestHint={isLoggedIn ? null : "Guest · preference saved on this device only"}
    >
      {LANGUAGES.map((lang) => {
        const active = selected === lang.id;
        return (
          <TouchableOpacity
            key={lang.id}
            onPress={() => pick(lang.id)}
            activeOpacity={0.85}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 16,
              borderBottomWidth: 1,
              borderBottomColor: "#F2F4F7",
            }}
          >
            <Text style={{ fontFamily: "Urbanist_600SemiBold", fontSize: 16, color: "#101828" }}>
              {lang.label}
            </Text>
            <Text style={{ fontFamily: "Urbanist_700Bold", color: active ? GREEN : "#D0D5DD" }}>
              {active ? "Selected" : "Select"}
            </Text>
          </TouchableOpacity>
        );
      })}
    </SettingsScreenShell>
  );
}
