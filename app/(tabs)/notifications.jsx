import { View, Text, FlatList, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Typography } from "../../assets/typography";
import { Colors } from "../../assets/Color.js";

const NOTIFICATIONS = [
  {
    id: "1",
    title: "Booking Confirmed",
    message: "Your Karachi → Lahore trip on SkyLine Express is confirmed.",
    time: "2 min ago",
    icon: "checkmark-circle",
  },
  {
    id: "2",
    title: "Departure Reminder",
    message: "Your bus departs tomorrow at 8:00 AM from Karachi Terminal.",
    time: "1 hour ago",
    icon: "time",
  },
  {
    id: "3",
    title: "Special Offer",
    message: "Get 15% off on your next intercity booking with City Connect.",
    time: "3 hours ago",
    icon: "pricetag",
  },
  {
    id: "4",
    title: "Route Update",
    message: "Metro Transit added a new Lahore → Islamabad route.",
    time: "Yesterday",
    icon: "bus",
  },
];

export default function Notifications() {
  const renderItem = ({ item }) => (
    <View className="bg-[#F9FAFB] rounded-2xl p-4 mb-3 mx-4 flex-row border border-[#E4E7EC]">
      <View
        style={{ backgroundColor: Colors.ICON_BG }}
        className="w-12 h-12 rounded-full items-center justify-center mr-3"
      >
        <Ionicons name={item.icon} size={24} color={Colors.ICON} />
      </View>
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <Text
            style={[
              Typography.body,
              { fontFamily: "Urbanist_600SemiBold", flex: 1 },
            ]}
          >
            {item.title}
          </Text>
          <Text style={[Typography.label, { fontSize: 11, marginLeft: 8 }]}>
            {item.time}
          </Text>
        </View>
        <Text style={Typography.label}>{item.message}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View className="px-4 pt-2 pb-4">
        <Text style={Typography.screenTitle}>Notifications</Text>
        <Text style={[Typography.screenSubtitle, { marginTop: 4 }]}>
          Stay updated on your journeys
        </Text>
      </View>

      <FlatList
        data={NOTIFICATIONS}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        ListEmptyComponent={
          <View className="items-center py-20">
            <Ionicons name="notifications-off" size={48} color="#989898" />
            <Text style={[Typography.label, { marginTop: 16 }]}>
              No notifications yet
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
