import { Text } from "react-native";
import Constants from "expo-constants";
import SettingsScreenShell, { InfoCard } from "../../components/SettingsScreenShell";

export default function About() {
  const version = Constants.expoConfig?.version || "1.0.0";

  return (
    <SettingsScreenShell title="About App">
      <InfoCard label="App name" value="City to City" />
      <InfoCard label="Version" value={version} />
      <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 14, color: "#475467", lineHeight: 22, marginTop: 8 }}>
        Book intercity journeys with trusted agencies across Pakistan. Invite friends, earn rewards,
        and manage your trips in one place.
      </Text>
    </SettingsScreenShell>
  );
}
