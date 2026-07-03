import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useState, useEffect, useCallback, useMemo } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import AgencyCard from "../../components/AgencyCard";
import BookJourneyModal from "../../components/BookJourneyModal";
import SectionHeader from "../../components/SectionHeader";
import {
  NEARBY_AGENCIES,
  POPULAR_AGENCIES,
  DEFAULT_CITY,
} from "../../store/agencies";
import { Typography } from "../../assets/typography";

import locationImage from "../../assets/images/location.png";

const KNOWN_CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Peshawar",
  "Multan",
  "Hyderabad",
  "Faisalabad",
];

const matchKnownCity = (name) => {
  if (!name) return DEFAULT_CITY;
  const found = KNOWN_CITIES.find(
    (city) => city.toLowerCase() === name.toLowerCase()
  );
  return found || DEFAULT_CITY;
};

// ---- TEMP mock bus generator ----
// Replace this with your real API / store call once it's ready.
const AGENCY_POOL = [
  { id: "daewoo", name: "Daewoo Express", rating: 4.5 },
  { id: "faisal", name: "Faisal Movers", rating: 4.2 },
  { id: "skyways", name: "Skyways", rating: 3.9 },
  { id: "bilal", name: "Bilal Travels", rating: 4.0 },
  { id: "niazi", name: "Niazi Express", rating: 3.7 },
];

const hashSeed = (str) =>
  str.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);

const generateBuses = (from, to, date) => {
  if (!from || !to || from === to) return [];
  const seed = hashSeed(`${from}-${to}-${date?.toDateString?.() || ""}`);
  return AGENCY_POOL.map((agency, idx) => {
    const basePrice = 1500 + ((seed + idx * 137) % 2500);
    const departureHour = (6 + idx * 3) % 24;
    const durationHrs = 4 + ((seed + idx) % 6);
    return {
      id: `${agency.id}-${from}-${to}-${idx}`,
      agencyId: agency.id,
      agencyName: agency.name,
      rating: agency.rating,
      from,
      to,
      departureTime: `${String(departureHour).padStart(2, "0")}:00`,
      durationHrs,
      price: basePrice,
      seatsAvailable: 5 + ((seed + idx * 7) % 30),
      busType: idx % 2 === 0 ? "AC Standard" : "AC Executive",
    };
  }).sort((a, b) => a.price - b.price); // default sort: price low -> high (no visible control)
};

const formatDate = (date) =>
  date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

// ---- Reusable accordion field used inside the "Book your journey" card ----
function JourneyField({ label, value, isOpen, onPress, children }) {
  return (
    <View className="mb-2">
      <TouchableOpacity
        onPress={onPress}
        className="flex-row items-center justify-between bg-[#F9FAFB] rounded-xl px-4 py-4 border border-[#E4E7EC]"
        activeOpacity={0.85}
      >
        <Text
          style={{
            fontFamily: value ? "Urbanist_600SemiBold" : "Urbanist_500Medium",
            fontSize: 16,
            color: value ? "#101828" : "#98A2B3",
          }}
        >
          {value || label}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          size={20}
          color="#667085"
        />
      </TouchableOpacity>
      {isOpen && children ? (
        <View className="bg-white rounded-xl mt-2 border border-[#E4E7EC] overflow-hidden">
          {children}
        </View>
      ) : null}
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const [locationLabel, setLocationLabel] = useState("Karachi, Pakistan");
  const [profileImage, setProfileImage] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(true);

  // ---- Journey fields: start EMPTY, only populate once the user picks ----
  const [departureCity, setDepartureCity] = useState(null);
  const [arrivalCity, setArrivalCity] = useState(null);
  const [arrivalDate, setArrivalDate] = useState(null);

  // ---- Only one field open at a time (inside the modal) ----
  const [openField, setOpenField] = useState(null); // "departure" | "arrival" | "date" | "buses" | null
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ---- Book your journey bottom-sheet modal ----
  const [journeyModalVisible, setJourneyModalVisible] = useState(false);

  const detectLocation = useCallback(async () => {
    try {
      setLoadingLocation(true);
      const savedLabel = await AsyncStorage.getItem("userLocationLabel");
      if (savedLabel) setLocationLabel(savedLabel);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const [place] = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      const city = matchKnownCity(place?.city || place?.subregion);
      const label = place?.city
        ? `${place.city}${place.country ? `, ${place.country}` : ", Pakistan"}`
        : `${city}, Pakistan`;

      await AsyncStorage.setItem("userCity", city);
      await AsyncStorage.setItem("userLocationLabel", label);
      setLocationLabel(label);
    } catch {
      setLocationLabel(`${DEFAULT_CITY}, Pakistan`);
    } finally {
      setLoadingLocation(false);
    }
  }, []);

  useEffect(() => {
    detectLocation();
    AsyncStorage.getItem("userProfileImage").then((uri) => {
      if (uri) setProfileImage(uri);
    });
  }, [detectLocation]);

  const pickProfileImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "Allow photo access to set your profile image.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      await AsyncStorage.setItem("userProfileImage", uri);
      setProfileImage(uri);
    }
  };

  const agenciesWithDestination = (list) =>
    list.map((agency) => ({
      ...agency,
      city: arrivalCity || agency.city,
    }));

  const handleSelectDeparture = (city) => {
    setDepartureCity(city);
    if (arrivalCity === city) setArrivalCity(null);
    setOpenField(null);
  };

  const handleSelectArrival = (city) => {
    setArrivalCity(city);
    setOpenField(null);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (event.type !== "dismissed" && selectedDate) {
      setArrivalDate(selectedDate);
    }
  };

  // ---- Buses: only generated once departure, arrival & date are all picked ----
  const buses = useMemo(
    () => generateBuses(departureCity, arrivalCity, arrivalDate),
    [departureCity, arrivalCity, arrivalDate]
  );

  const journeyReady = !!(departureCity && arrivalCity && arrivalDate);

  const journeySummary = useMemo(() => {
    const parts = [];
    if (departureCity && arrivalCity) parts.push(`${departureCity} → ${arrivalCity}`);
    else if (departureCity) parts.push(departureCity);
    else if (arrivalCity) parts.push(arrivalCity);
    if (arrivalDate) parts.push(formatDate(arrivalDate));
    return parts.length ? parts.join(" • ") : "Book your journey";
  }, [departureCity, arrivalCity, arrivalDate]);

  const closeJourneyModal = () => {
    setOpenField(null);
    setShowDatePicker(false);
    setJourneyModalVisible(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header: location image + user photo */}
        <View className="flex-row items-center justify-between px-4 pt-2 pb-4">
          <TouchableOpacity
            className="flex-row items-center flex-1"
            onPress={detectLocation}
            activeOpacity={0.7}
          >
            <Image
              source={locationImage}
              style={{ width: 40, height: 40 }}
              resizeMode="contain"
              className="mr-3"
            />
            <View className="flex-1">
              {loadingLocation ? (
                <ActivityIndicator size="small" color="#1CBF8E" style={{ alignSelf: "flex-start", marginTop: 4 }} />
              ) : (
                <Text
                  style={[
                    Typography.body,
                    { fontFamily: "Urbanist_600SemiBold", fontSize: 15 },
                  ]}
                  numberOfLines={1}
                >
                  {locationLabel}
                </Text>
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={pickProfileImage}
            onLongPress={() => router.push("/profile")}
            className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#E4E7EC] items-center justify-center bg-[#F9FAFB]"
            activeOpacity={0.85}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={{ width: 44, height: 44 }}
                resizeMode="cover"
              />
            ) : (
              <Text
                style={{
                  fontFamily: "Urbanist_700Bold",
                  fontSize: 18,
                  color: "#1CBF8E",
                }}
              >
                +
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Heading */}
        <View className="px-4 mb-6">
          <Text style={Typography.heroTitle}>
            Your Gateway to Seamless{"\n"}Travel!
          </Text>
        </View>

        {/* Book your journey — opens animated bottom sheet */}
        <View className="px-4 mb-6">
          <Text style={[Typography.bookJourneyLabel, { marginBottom: 8 }]}>
            Book your journey
          </Text>

          <TouchableOpacity
            onPress={() => setJourneyModalVisible(true)}
            className="flex-row items-center justify-between bg-[#F9FAFB] rounded-2xl px-4 py-4 border border-[#E4E7EC]"
            activeOpacity={0.85}
            style={{
              shadowColor: "#101828",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.04,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: "#1CBF8E1A",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Ionicons name="bus-outline" size={18} color="#1CBF8E" />
              </View>
              <Text
                style={{
                  fontFamily: journeyReady ? "Urbanist_600SemiBold" : "Urbanist_500Medium",
                  fontSize: 15,
                  color: journeyReady ? "#101828" : "#98A2B3",
                  flex: 1,
                }}
                numberOfLines={2}
              >
                {journeySummary}
              </Text>
            </View>
            <Ionicons name="chevron-up" size={18} color="#1CBF8E" />
          </TouchableOpacity>
        </View>

        <BookJourneyModal
          visible={journeyModalVisible}
          onClose={closeJourneyModal}
        >
          {/* Departure */}
          <JourneyField
            label="Departure"
            value={departureCity}
            isOpen={openField === "departure"}
            onPress={() => setOpenField(openField === "departure" ? null : "departure")}
          >
            {KNOWN_CITIES.map((city) => (
              <TouchableOpacity
                key={city}
                onPress={() => handleSelectDeparture(city)}
                className={`px-4 py-3 border-b border-[#E4E7EC] ${
                  departureCity === city ? "bg-[#1CBF8E0A]" : ""
                }`}
                activeOpacity={0.7}
              >
                <Text
                  style={{
                    fontFamily: departureCity === city ? "Urbanist_600SemiBold" : "Urbanist_400Regular",
                    color: departureCity === city ? "#1CBF8E" : "#344054",
                  }}
                >
                  {city}
                </Text>
              </TouchableOpacity>
            ))}
          </JourneyField>

          {/* Arrival */}
          <JourneyField
            label="Arrival"
            value={arrivalCity}
            isOpen={openField === "arrival"}
            onPress={() => setOpenField(openField === "arrival" ? null : "arrival")}
          >
            {KNOWN_CITIES.filter((c) => c !== departureCity).map((city) => (
              <TouchableOpacity
                key={city}
                onPress={() => handleSelectArrival(city)}
                className={`px-4 py-3 border-b border-[#E4E7EC] ${
                  arrivalCity === city ? "bg-[#1CBF8E0A]" : ""
                }`}
                activeOpacity={0.7}
              >
                <Text
                  style={{
                    fontFamily: arrivalCity === city ? "Urbanist_600SemiBold" : "Urbanist_400Regular",
                    color: arrivalCity === city ? "#1CBF8E" : "#344054",
                  }}
                >
                  {city}
                </Text>
              </TouchableOpacity>
            ))}
          </JourneyField>

          {/* Departure Date */}
          <JourneyField
            label="Departure Date"
            value={arrivalDate ? formatDate(arrivalDate) : null}
            isOpen={showDatePicker}
            onPress={() => setShowDatePicker(!showDatePicker)}
          />
          {showDatePicker && (
            <DateTimePicker
              value={arrivalDate || new Date()}
              mode="date"
              minimumDate={new Date()}
              onChange={onDateChange}
            />
          )}

          {/* Busses List */}
          <JourneyField
            label="Busses List"
            value={journeyReady ? `${buses.length} Buses Found` : null}
            isOpen={openField === "buses"}
            onPress={() => setOpenField(openField === "buses" ? null : "buses")}
          >
            {!journeyReady ? (
              <View className="px-4 py-6 items-center">
                <Text style={{ fontFamily: "Urbanist_500Medium", color: "#667085", textAlign: "center" }}>
                  Select departure, arrival and date to see buses.
                </Text>
              </View>
            ) : buses.length === 0 ? (
              <View className="px-4 py-6 items-center">
                <Text style={{ fontFamily: "Urbanist_500Medium", color: "#667085" }}>
                  No buses found for this route.
                </Text>
              </View>
            ) : (
              <View className="p-3">
                {buses.map((bus) => (
                  <TouchableOpacity
                    key={bus.id}
                    className="bg-white rounded-xl border border-[#E4E7EC] p-4 mb-3"
                    activeOpacity={0.85}
                    onPress={() => {
                      closeJourneyModal();
                      router.push({
                        pathname: "/bus-details",
                        params: { busId: bus.id },
                      });
                    }}
                  >
                    <View className="flex-row items-center justify-between mb-2">
                      <View>
                        <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 15, color: "#101828" }}>
                          {bus.agencyName}
                        </Text>
                        <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 12, color: "#667085" }}>
                          {bus.busType}
                        </Text>
                      </View>
                      <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 16, color: "#1CBF8E" }}>
                        Rs {bus.price.toLocaleString()}
                      </Text>
                    </View>
                    <View className="flex-row items-center justify-between">
                      <View className="flex-row items-center">
                        <Ionicons name="time-outline" size={14} color="#667085" />
                        <Text style={{ fontFamily: "Urbanist_500Medium", fontSize: 12, color: "#667085", marginLeft: 4 }}>
                          {bus.departureTime} • {bus.durationHrs}h
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Ionicons name="star" size={14} color="#F59E0B" />
                        <Text style={{ fontFamily: "Urbanist_500Medium", fontSize: 12, color: "#667085", marginLeft: 4 }}>
                          {bus.rating}
                        </Text>
                      </View>
                      <Text style={{ fontFamily: "Urbanist_500Medium", fontSize: 12, color: "#667085" }}>
                        {bus.seatsAvailable} seats left
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </JourneyField>
        </BookJourneyModal>

        {/* Choose Near You — horizontal scroll inside main scroll */}
        <SectionHeader
          title="Choose Near You!"
          onSeeAll={() => Alert.alert("See All", "All nearby agencies coming soon.")}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          nestedScrollEnabled
        >
          {agenciesWithDestination(NEARBY_AGENCIES).map((agency) => (
            <AgencyCard key={agency.id} agency={agency} />
          ))}
        </ScrollView>

        {/* Popular Agencies */}
        <SectionHeader
          title="Popular Agencies"
          onSeeAll={() => Alert.alert("See All", "All popular agencies coming soon.")}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
          nestedScrollEnabled
        >
          {agenciesWithDestination(POPULAR_AGENCIES).map((agency) => (
            <AgencyCard key={agency.id} agency={agency} />
          ))}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}