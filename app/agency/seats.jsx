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
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getAgencyById } from "../../store/agencies";
import { Typography } from "../../assets/typography";
import bookingformimg from "../../assets/images/bookingformimg.png";

const AVAILABLE_SEATS = [2, 4, 6, 8, 17, 14, 20, 13];

function SeatCheckbox({ seatNumber, selected, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 14,
        paddingHorizontal: 4,
      }}
    >
      <Text
        style={{
          fontFamily: "Urbanist_600SemiBold",
          fontSize: 14,
          color: "#98A2B3",
        }}
      >
        Seat No. {String(seatNumber).padStart(2, "0")}
      </Text>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 4,
          borderWidth: 1.5,
          borderColor: selected ? "#1CBF8E" : "#D0D5DD",
          backgroundColor: selected ? "#1CBF8E" : "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {selected ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
      </View>
    </TouchableOpacity>
  );
}

export default function AgencySeats() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { id, date, from, to, time } = useLocalSearchParams();

  const agency = getAgencyById(String(id));
  const [profileImage, setProfileImage] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  const illustrationSize = Math.min(screenHeight * 0.22, 170);

  const seatColumns = useMemo(() => {
    const midpoint = Math.ceil(AVAILABLE_SEATS.length / 2);
    return [AVAILABLE_SEATS.slice(0, midpoint), AVAILABLE_SEATS.slice(midpoint)];
  }, []);

  useEffect(() => {
    AsyncStorage.getItem("userProfileImage").then((uri) => {
      if (uri) setProfileImage(uri);
    });
  }, []);

  const toggleSeat = (seatNumber) => {
    setSelectedSeats((current) =>
      current.includes(seatNumber)
        ? current.filter((seat) => seat !== seatNumber)
        : [...current, seatNumber]
    );
  };

  const handleBookNow = () => {
    if (selectedSeats.length === 0) {
      Alert.alert("Select seats", "Please select at least one seat to continue.");
      return;
    }

    const seatLabels = selectedSeats
      .sort((a, b) => a - b)
      .map((seat) => String(seat).padStart(2, "0"))
      .join(", ");

    const seatCount = selectedSeats.length;
    const fare = String(seatCount * 3000);

    router.push({
      pathname: "/agency/mybookingdetails",
      params: {
        id: String(id),
        date: date ?? "",
        from: from ?? "",
        to: to ?? "",
        time: time ?? "",
        seat: seatLabels,
        fare,
        year: String(new Date().getFullYear()),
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
              marginBottom: 20,
            }}
          >
            Select the Available Seats
          </Text>

          <Text
            style={{
              fontFamily: "Urbanist_700Bold",
              fontSize: 15,
              color: "#101828",
              marginBottom: 12,
            }}
          >
            Available Seats
          </Text>

          <View
            style={{
              borderWidth: 1,
              borderColor: "#D0D5DD",
              borderStyle: "dashed",
              borderRadius: 12,
              paddingHorizontal: 16,
              paddingVertical: 8,
              marginBottom: 24,
            }}
          >
            <View style={{ flexDirection: "row" }}>
              {seatColumns.map((column, columnIndex) => (
                <View key={columnIndex} style={{ flex: 1 }}>
                  {column.map((seatNumber) => (
                    <SeatCheckbox
                      key={seatNumber}
                      seatNumber={seatNumber}
                      selected={selectedSeats.includes(seatNumber)}
                      onPress={() => toggleSeat(seatNumber)}
                    />
                  ))}
                </View>
              ))}
            </View>
          </View>

          <View style={{ flex: 1, minHeight: 24 }} />

          <TouchableOpacity
            onPress={handleBookNow}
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
              Book Now
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </View>
  );
}
