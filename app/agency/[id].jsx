import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
  Platform,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAgencyById, KNOWN_CITIES } from "../../store/agencies";
import { Typography } from "../../assets/typography";
import bookingformimg from "../../assets/images/bookingformimg.png";

const DEPARTURE_TIMES = [
  "06:30 Am",
  "09:00 Am",
  "12:00 Pm",
  "03:30 Pm",
  "06:30 Pm",
  "09:00 Pm",
];

const formatDateShort = (date) =>
  `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;

function FormRow({ label, value, placeholder, isOpen, onPress, children }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={{
          backgroundColor: "#F3F4F6",
          borderRadius: 14,
          paddingHorizontal: 18,
          paddingVertical: 17,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: "Urbanist_600SemiBold",
            fontSize: 14,
            color: "#344054",
            flexShrink: 0,
            marginRight: 12,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            fontFamily: "Urbanist_400Regular",
            fontSize: 14,
            color: value ? "#989898" : "#C5C8CE",
            textAlign: "right",
            flex: 1,
          }}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>
      </TouchableOpacity>
      {isOpen && children ? (
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 14,
            marginTop: 8,
            borderWidth: 1,
            borderColor: "#E4E7EC",
            overflow: "hidden",
          }}
        >
          {children}
        </View>
      ) : null}
    </View>
  );
}

function OptionItem({ label, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={{
        paddingHorizontal: 18,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F2F4F7",
        backgroundColor: selected ? "#1CBF8E0A" : "#FFFFFF",
      }}
    >
      <Text
        style={{
          fontFamily: selected ? "Urbanist_600SemiBold" : "Urbanist_400Regular",
          fontSize: 14,
          color: selected ? "#1CBF8E" : "#344054",
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function AgencyJourney() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { id } = useLocalSearchParams();
  const agency = getAgencyById(String(id));

  const [profileImage, setProfileImage] = useState(null);
  const [travelDate, setTravelDate] = useState(null);
  const [departureCity, setDepartureCity] = useState(null);
  const [arrivalCity, setArrivalCity] = useState(null);
  const [departureTime, setDepartureTime] = useState(null);
  const [openField, setOpenField] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const illustrationSize = Math.min(screenHeight * 0.22, 170);

  const arrivalOptions = useMemo(
    () => KNOWN_CITIES.filter((city) => city !== departureCity),
    [departureCity]
  );

  useEffect(() => {
    AsyncStorage.getItem("userProfileImage").then((uri) => {
      if (uri) setProfileImage(uri);
    });
  }, []);

  const toggleField = (field) => {
    setOpenField((current) => (current === field ? null : field));
    if (field !== "date") setShowDatePicker(false);
  };

  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (event.type !== "dismissed" && selectedDate) {
      setTravelDate(selectedDate);
      if (Platform.OS === "android") setOpenField(null);
    }
  };

  const handleCheckSeats = () => {
    if (!travelDate || !departureCity || !arrivalCity || !departureTime) {
      Alert.alert("Incomplete form", "Please fill in all fields before checking seats.");
      return;
    }

    router.push({
      pathname: "/agency/seats",
      params: {
        id: String(agency.id),
        date: formatDateShort(travelDate),
        from: departureCity,
        to: arrivalCity,
        time: departureTime,
      },
    });
  };

  if (!agency) {
    return (
      <SafeAreaView className="flex-1 bg-[#F2F4F7] items-center justify-center px-6">
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={Typography.screenTitle}>Agency not found</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4">
          <Text style={{ fontFamily: "Urbanist_600SemiBold", color: "#1CBF8E" }}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F4F7" }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#F2F4F7" />

      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F2F4F7" }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
            paddingTop: Platform.OS === "android" ? 8 : 4,
            paddingBottom: 12,
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "#E8F8F2",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="arrow-back" size={22} color="#1CBF8E" />
          </TouchableOpacity>

          <Text
            style={{
              fontFamily: "Urbanist_700Bold",
              fontSize: 18,
              color: "#101828",
              flex: 1,
              textAlign: "center",
              marginHorizontal: 12,
            }}
            numberOfLines={1}
          >
            {agency.name}
          </Text>

          <TouchableOpacity
            onPress={() => router.push("/profile")}
            activeOpacity={0.85}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              overflow: "hidden",
              borderWidth: 2,
              borderColor: "#E4E7EC",
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={{ width: 42, height: 42 }}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person" size={20} color="#98A2B3" />
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
          paddingTop: 4,
          paddingBottom: 8,
          minHeight: illustrationSize + 24,
        }}
      >
        <Image
          source={bookingformimg}
          style={{
            width: illustrationSize * 1.55,
            height: illustrationSize,
          }}
          resizeMode="contain"
        />
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingTop: 28,
          shadowColor: "#101828",
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 12,
        }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingBottom: Math.max(insets.bottom, 16) + 8,
          }}
        >
          <Text
            style={{
              fontFamily: "Urbanist_700Bold",
              fontSize: 20,
              color: "#101828",
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            Let&apos;s begin your Journey
          </Text>

          <FormRow
            label="Date"
            value={travelDate ? formatDateShort(travelDate) : null}
            placeholder="Select date"
            isOpen={showDatePicker}
            onPress={() => {
              setOpenField(null);
              setShowDatePicker(!showDatePicker);
            }}
          />
          {showDatePicker && (
            <View style={{ marginBottom: 12 }}>
              <DateTimePicker
                value={travelDate || new Date()}
                mode="date"
                minimumDate={new Date()}
                onChange={onDateChange}
                display={Platform.OS === "ios" ? "spinner" : "default"}
              />
              {Platform.OS === "ios" && (
                <TouchableOpacity
                  onPress={() => {
                    setShowDatePicker(false);
                    setOpenField(null);
                  }}
                  style={{
                    alignSelf: "flex-end",
                    paddingVertical: 8,
                    paddingHorizontal: 4,
                  }}
                >
                  <Text style={{ fontFamily: "Urbanist_600SemiBold", color: "#1CBF8E" }}>
                    Done
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <FormRow
            label="Departure Destination"
            value={departureCity}
            placeholder="Select city"
            isOpen={openField === "departure"}
            onPress={() => toggleField("departure")}
          >
            {KNOWN_CITIES.map((city) => (
              <OptionItem
                key={city}
                label={city}
                selected={departureCity === city}
                onPress={() => {
                  setDepartureCity(city);
                  if (arrivalCity === city) setArrivalCity(null);
                  setOpenField(null);
                }}
              />
            ))}
          </FormRow>

          <FormRow
            label="Arrival Destination"
            value={arrivalCity}
            placeholder="Select city"
            isOpen={openField === "arrival"}
            onPress={() => toggleField("arrival")}
          >
            {arrivalOptions.map((city) => (
              <OptionItem
                key={city}
                label={city}
                selected={arrivalCity === city}
                onPress={() => {
                  setArrivalCity(city);
                  setOpenField(null);
                }}
              />
            ))}
          </FormRow>

          <FormRow
            label="Departure Time"
            value={departureTime}
            placeholder="Select time"
            isOpen={openField === "time"}
            onPress={() => toggleField("time")}
          >
            {DEPARTURE_TIMES.map((time) => (
              <OptionItem
                key={time}
                label={time}
                selected={departureTime === time}
                onPress={() => {
                  setDepartureTime(time);
                  setOpenField(null);
                }}
              />
            ))}
          </FormRow>

          <View style={{ flex: 1, minHeight: 24 }} />

          <TouchableOpacity
            onPress={handleCheckSeats}
            activeOpacity={0.9}
            style={{
              backgroundColor: "#1CBF8E",
              borderRadius: 14,
              paddingVertical: 16,
              alignItems: "center",
              marginTop: 10,
              marginBottom: 35,
            }}
          >
            <Text
              style={{
                fontFamily: "Urbanist_700Bold",
                fontSize: 16,
                color: "#FFFFFF",
              }}
            >
              Check for Available Seats
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}
