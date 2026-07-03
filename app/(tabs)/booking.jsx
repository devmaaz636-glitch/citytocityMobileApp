import {
  View,
  Text,
  FlatList,
  StatusBar,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Typography } from "../../assets/typography";
import { Colors } from "../../assets/Color.js";

const BOOKINGS = [
  {
    id: "1",
    route: "Karachi → Lahore",
    agency: "SkyLine Express",
    date: "Jun 22, 2026",
    time: "8:00 AM",
    seats: "2 Seats",
    status: "Confirmed",
    statusColor: "#2ecc71",
  },
  {
    id: "2",
    route: "Lahore → Islamabad",
    agency: "City Connect",
    date: "Jul 5, 2026",
    time: "10:30 AM",
    seats: "1 Seat",
    status: "Pending",
    statusColor: Colors.ICON,
  },
  {
    id: "3",
    route: "Islamabad → Peshawar",
    agency: "Metro Transit",
    date: "Jul 12, 2026",
    time: "6:00 PM",
    seats: "3 Seats",
    status: "Confirmed",
    statusColor: "#2ecc71",
  },
];

export default function Booking() {
  const renderItem = ({ item }) => (
    <View className="bg-[#F9FAFB] rounded-2xl p-4 mb-3 mx-4 border border-[#E4E7EC]">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1">
          <Ionicons name="bus" size={22} color={Colors.ICON} />
          <Text
            style={[
              Typography.body,
              { fontFamily: "Urbanist_600SemiBold", marginLeft: 8 },
            ]}
          >
            {item.route}
          </Text>
        </View>
        <View
          style={{ backgroundColor: `${item.statusColor}22` }}
          className="px-3 py-1 rounded-full"
        >
          <Text
            style={{
              fontFamily: "Urbanist_600SemiBold",
              fontSize: 11,
              color: item.statusColor,
            }}
          >
            {item.status}
          </Text>
        </View>
      </View>

      <View className="border-t border-[#E4E7EC] pt-3">
        <View className="flex-row items-center mb-2">
          <Ionicons name="business" size={16} color="#989898" />
          <Text style={[Typography.label, { marginLeft: 8 }]}>{item.agency}</Text>
        </View>
        <View className="flex-row items-center mb-2">
          <Ionicons name="calendar" size={16} color="#989898" />
          <Text style={[Typography.label, { marginLeft: 8 }]}>
            {item.date} · {item.time}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="people" size={16} color="#989898" />
          <Text style={[Typography.label, { marginLeft: 8 }]}>{item.seats}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-4 pt-2 pb-4 flex-row items-center justify-between">
        <View>
          <Text style={Typography.screenTitle}>My Bookings</Text>
          <Text style={[Typography.screenSubtitle, { marginTop: 4 }]}>
            Track and manage your trips
          </Text>
        </View>
        <TouchableOpacity
          className="px-4 py-2 rounded-xl"
          style={{ backgroundColor: Colors.ICON }}
          activeOpacity={0.85}
        >
          <Text
            style={{
              fontFamily: "Urbanist_600SemiBold",
              fontSize: 13,
              color: "#FFFFFF",
            }}
          >
            + New
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={BOOKINGS}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <Ionicons name="ticket-outline" size={48} color="#989898" />
            <Text style={[Typography.label, { marginTop: 16, textAlign: "center" }]}>
              No bookings yet. Book your first journey from the Home tab.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
