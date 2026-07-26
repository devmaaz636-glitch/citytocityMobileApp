import { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StatusBar,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAuthSession } from "../../hooks/useAuthSession";
import { useBookings } from "../../hooks/useBookings";

const GREEN = "#1CBF8E";
const GREEN_BG = "#E8F8F2";

const TABS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "canceled", label: "Canceled" },
];

function BookingCard({ item }) {
  return (
    <View
      className="bg-white rounded-2xl p-4 mx-4 mb-4"
      style={{
        shadowColor: "#101828",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
      }}
    >
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center flex-1">
          <View
            className="w-10 h-10 rounded-full items-center justify-center overflow-hidden mr-3"
            style={{ backgroundColor: "#374151" }}
          >
            {item.companyLogo ? (
              <Image source={{ uri: item.companyLogo }} style={{ width: "100%", height: "100%" }} />
            ) : (
              <Text style={{ fontFamily: "Urbanist_700Bold", color: "#FFFFFF" }}>
                {(item.company || "A").charAt(0)}
              </Text>
            )}
          </View>
          <Text
            style={{ fontFamily: "Urbanist_700Bold" }}
            className="text-[17px] text-[#101828]"
            numberOfLines={1}
          >
            {item.company}
          </Text>
        </View>

        <View style={{ backgroundColor: GREEN }} className="px-3.5 py-1.5 rounded-full">
          <Text style={{ fontFamily: "Urbanist_600SemiBold" }} className="text-white text-[11px]">
            {item.seatType || "Standard"}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center justify-between mb-1">
        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[16px] text-[#101828]">
          {item.departureTime}
        </Text>

        <View className="flex-1 items-center px-2">
          <View className="flex-row items-center w-full">
            <View className="flex-1 h-[1px] border-t border-dashed border-[#D0D5DD]" />
            <Ionicons name="car-sport" size={16} color="#98A2B3" style={{ marginHorizontal: 6 }} />
            <View className="flex-1 h-[1px] border-t border-dashed border-[#D0D5DD]" />
          </View>
          <Text style={{ fontFamily: "Urbanist_400Regular" }} className="text-[11px] text-[#98A2B3] mt-1">
            {item.duration || "—"}
          </Text>
        </View>

        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[16px] text-[#101828]">
          {item.arrivalTime || "—"}
        </Text>
      </View>

      <View className="flex-row items-center justify-between mb-4">
        <Text style={{ fontFamily: "Urbanist_400Regular" }} className="text-[12px] text-[#667085]">
          {item.from}
        </Text>
        <Text style={{ fontFamily: "Urbanist_400Regular" }} className="text-[12px] text-[#667085]">
          {item.to}
        </Text>
      </View>

      <View className="border-t border-dashed border-[#E4E7EC] pt-3 flex-row items-center justify-between">
        <View style={{ backgroundColor: GREEN_BG }} className="px-3 py-1.5 rounded-full">
          <Text style={{ fontFamily: "Urbanist_600SemiBold" }} className="text-[#1CBF8E] text-[12px]">
            {item.seats}
          </Text>
        </View>
        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[16px] text-[#101828]">
          {typeof item.fare === "number" ? `${item.fare.toLocaleString()} PKR` : item.fare}
        </Text>
      </View>
    </View>
  );
}

export default function Booking() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [profileImage, setProfileImage] = useState(null);
  const { userEmail, isGuest } = useAuthSession();
  const { data: bookings = [], isLoading, refetch, isFetching } = useBookings(userEmail, isGuest);

  useEffect(() => {
    AsyncStorage.getItem("userProfileImage").then((uri) => {
      if (uri) setProfileImage(uri);
    });
  }, []);

  const filteredBookings = useMemo(
    () => (bookings || []).filter((b) => (b.status || "upcoming") === activeTab),
    [bookings, activeTab]
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="flex-row items-center justify-between px-4 pt-1 pb-4">
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.8}
          style={{ backgroundColor: GREEN_BG }}
          className="w-11 h-11 rounded-full items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color={GREEN} />
        </TouchableOpacity>

        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[20px] text-[#101828]">
          My Bookings
        </Text>

        <TouchableOpacity
          onPress={() => router.push("/profile")}
          activeOpacity={0.85}
          className="w-11 h-11 rounded-full overflow-hidden bg-[#F2F4F7] items-center justify-center"
        >
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
          ) : (
            <Ionicons name="person" size={20} color="#98A2B3" />
          )}
        </TouchableOpacity>
      </View>

      {!isGuest ? (
        <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 12, color: "#98A2B3", paddingHorizontal: 16, marginBottom: 8 }}>
          Showing your bookings{isFetching ? " · refreshing…" : ""}
        </Text>
      ) : (
        <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 12, color: "#98A2B3", paddingHorizontal: 16, marginBottom: 8 }}>
          Guest preview · sign in to see your real bookings
        </Text>
      )}

      <View className="flex-row px-4 mb-5">
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <TouchableOpacity key={tab.key} onPress={() => setActiveTab(tab.key)} activeOpacity={0.8} className="mr-6">
              <Text
                style={{ fontFamily: active ? "Urbanist_700Bold" : "Urbanist_400Regular" }}
                className={`text-[16px] ${active ? "text-[#101828]" : "text-[#98A2B3]"}`}
              >
                {tab.label}
              </Text>
              {active && <View style={{ backgroundColor: GREEN }} className="h-[3px] rounded-full mt-1.5 w-full" />}
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          renderItem={({ item }) => <BookingCard item={item} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          onRefresh={refetch}
          refreshing={isFetching}
          ListEmptyComponent={
            <View className="items-center py-20 px-8">
              <Ionicons name="ticket-outline" size={48} color="#98A2B3" />
              <Text style={{ fontFamily: "Urbanist_400Regular" }} className="text-[#98A2B3] mt-4 text-center">
                No {activeTab} bookings yet.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}
