import { useEffect, useState } from "react";
import { Text, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import SettingsScreenShell, { InfoCard, GREEN } from "../../components/SettingsScreenShell";
import { useAuthSession } from "../../hooks/useAuthSession";

const GUEST_LOCATION = "Karachi, Pakistan";

export default function MyLocation() {
  const { isLoggedIn } = useAuthSession();
  const [label, setLabel] = useState(GUEST_LOCATION);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) {
      setLabel(GUEST_LOCATION);
      return;
    }
    AsyncStorage.getItem("userLocationLabel").then((saved) => {
      if (saved) setLabel(saved);
    });
  }, [isLoggedIn]);

  const refreshLocation = async () => {
    if (!isLoggedIn) {
      Alert.alert("Sign in required", "Sign in to save and update your live location.");
      return;
    }
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Allow location access to update your city.");
        return;
      }
      const position = await Location.getCurrentPositionAsync({});
      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      const next = place?.city
        ? `${place.city}${place.country ? `, ${place.country}` : ""}`
        : GUEST_LOCATION;
      setLabel(next);
      await AsyncStorage.setItem("userLocationLabel", next);
      if (place?.city) await AsyncStorage.setItem("userCity", place.city);
    } catch {
      Alert.alert("Error", "Could not refresh location.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SettingsScreenShell
      title="My Location"
      guestHint={isLoggedIn ? null : "Guest preview · showing default location"}
    >
      <InfoCard label="Current location" value={label} />
      <TouchableOpacity
        onPress={refreshLocation}
        activeOpacity={0.9}
        style={{
          backgroundColor: GREEN,
          borderRadius: 14,
          paddingVertical: 14,
          alignItems: "center",
          marginTop: 8,
        }}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={{ fontFamily: "Urbanist_700Bold", color: "#FFF", fontSize: 15 }}>
            {isLoggedIn ? "Refresh location" : "Sign in to update"}
          </Text>
        )}
      </TouchableOpacity>
    </SettingsScreenShell>
  );
}
