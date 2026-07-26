import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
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
import ConfirmBooking from "../agency/confirmboooking"; 

function DetailField({ label, value }) {
  return (
    <View style={{ flex: 1, marginBottom: 22 }}>
      <Text
        style={{
          fontFamily: "Urbanist_600SemiBold",
          fontSize: 13,
          color: "#98A2B3",
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: "Urbanist_700Bold",
          fontSize: 15,
          color: "#101828",
        }}
        numberOfLines={1}
      >
        {value ?? "-"}
      </Text>
    </View>
  );
}

function DetailRow({ left, right }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <DetailField label={left.label} value={left.value} />
      <DetailField label={right.label} value={right.value} />
    </View>
  );
}

export default function MyBookingDetails() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const {
    id,
    date,
    from,
    to,
    time,
    arrivalTime,
    fare,
    seat,
    year,
  } = useLocalSearchParams();

  const agency = getAgencyById(String(id));
  const [profileImage, setProfileImage] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const illustrationSize = Math.min(screenHeight * 0.22, 170);

  useEffect(() => {
    AsyncStorage.getItem("userProfileImage").then((uri) => {
      if (uri) setProfileImage(uri);
    });
  }, []);

  const bookingDetails = {
    seatNumber: seat ?? "A6",
    year: year ?? "2022",
    date: date ?? "9/12/2023",
    destination: to ?? "Skardu",
    departureTime: time ?? "12:30PM",
    arrivalTime: arrivalTime ?? "06:30PM",
    fare: fare ?? "3000",
    arrival: from ?? "Gilgit",
  };

  // "Book Now" now opens the confirmation modal instead of navigating directly
  const handleBookNowPress = () => {
    setShowConfirmModal(true);
  };

  // Runs when the user taps "Confirm" inside the modal.
  // Navigation to /paymentmethod is handled inside ConfirmBooking itself.
  const handleConfirmBooking = () => {
    setShowConfirmModal(false);
  };

  // Runs when the user taps "Cancel" or the close icon, or taps outside the modal
  const handleCancelBooking = () => {
    setShowConfirmModal(false);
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
            Booking Details
          </Text>

          <View
            style={{
              borderWidth: 1,
              borderColor: "#D0D5DD",
              borderStyle: "dashed",
              borderRadius: 12,
              backgroundColor: "#EAF7F2",
              paddingHorizontal: 16,
              paddingTop: 18,
              paddingBottom: 4,
              marginBottom: 24,
            }}
          >
            <DetailRow
              left={{ label: "Seat Number", value: bookingDetails.seatNumber }}
              right={{ label: "Year", value: bookingDetails.year }}
            />
            <DetailRow
              left={{ label: "Date", value: bookingDetails.date }}
              right={{ label: "Destination", value: bookingDetails.destination }}
            />
            <DetailRow
              left={{ label: "Departure Time", value: bookingDetails.departureTime }}
              right={{ label: "Arrival Time", value: bookingDetails.arrivalTime }}
            />
            <DetailRow
              left={{ label: "Fare", value: bookingDetails.fare }}
              right={{ label: "Arrival", value: bookingDetails.arrival }}
            />
          </View>

          <View style={{ flex: 1, minHeight: 24 }} />

          <TouchableOpacity
            onPress={handleBookNowPress}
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

      {/* Confirmation modal, blurred over the whole screen */}
      <ConfirmBooking
        visible={showConfirmModal}
        onCancel={handleCancelBooking}
        onConfirm={handleConfirmBooking}
        bookingId={id}
        bookingDetails={bookingDetails}
      />
    </View>
  );
}