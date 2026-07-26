import { View, Text, FlatList, StatusBar, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useAuthSession } from "../../hooks/useAuthSession";
import { useNotifications } from "../../hooks/useNotifications";

const GREEN = "#1CBF8E";
const GREEN_DARK = "#149A73";
const GREEN_BG = "#E8F8F2";

function MixedText({ parts, size = 13 }) {
  return (
    <Text style={{ fontSize: size, lineHeight: size + 6 }}>
      {(parts || []).map((part, i) => (
        <Text
          key={i}
          style={{
            fontFamily: part.bold ? "Urbanist_700Bold" : "Urbanist_400Regular",
            color: part.bold ? "#101828" : "#475467",
          }}
        >
          {part.text}
        </Text>
      ))}
    </Text>
  );
}

function CountdownBadge({ hours, minutes }) {
  return (
    <View className="flex-row rounded-full overflow-hidden">
      <View style={{ backgroundColor: GREEN_DARK }} className="px-2.5 py-1.5">
        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-white text-[11px]">
          {hours}
        </Text>
      </View>
      <View style={{ backgroundColor: GREEN }} className="px-2.5 py-1.5">
        <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-white text-[11px]">
          {minutes}
        </Text>
      </View>
    </View>
  );
}

function NotificationRow({ item }) {
  return (
    <View className="flex-row items-start px-4 py-3">
      <View style={{ backgroundColor: "#F2F4F7" }} className="w-11 h-11 rounded-full items-center justify-center mr-3">
        <Ionicons name="bus" size={18} color="#98A2B3" />
      </View>

      <View className="flex-1">
        <MixedText parts={item.parts} />
        <Text style={{ fontFamily: "Urbanist_400Regular" }} className="text-[11px] text-[#98A2B3] mt-1.5">
          {item.time}
        </Text>
      </View>

      {item.badge ? (
        <View className="ml-2 mt-0.5">
          <CountdownBadge hours={item.badge.hours} minutes={item.badge.minutes} />
        </View>
      ) : null}
    </View>
  );
}

export default function Notifications() {
  const router = useRouter();
  const { userEmail, isGuest } = useAuthSession();
  const { data: sections = [], isLoading, refetch, isFetching } = useNotifications(userEmail, isGuest);

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView edges={["top"]} className="bg-white">
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <View className="flex-row items-center justify-between px-4 pt-1 pb-3">
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            style={{ backgroundColor: GREEN_BG }}
            className="w-11 h-11 rounded-full items-center justify-center"
          >
            <Ionicons name="arrow-back" size={20} color={GREEN} />
          </TouchableOpacity>

          <Text style={{ fontFamily: "Urbanist_700Bold" }} className="text-[18px] text-[#101828]">
            Notification
          </Text>

          <TouchableOpacity
            activeOpacity={0.8}
            className="w-11 h-11 items-center justify-center"
            onPress={() => refetch()}
          >
            <Ionicons name="ellipsis-vertical" size={20} color={GREEN} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <Text
        style={{ fontFamily: "Urbanist_400Regular", fontSize: 12, color: "#98A2B3", paddingHorizontal: 16, marginBottom: 4 }}
      >
        {isGuest
          ? "Guest preview · sign in to see your notifications"
          : `Your notifications${isFetching ? " · refreshing…" : ""}`}
      </Text>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={GREEN} />
        </View>
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(section) => section.title}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 16, flexGrow: 1 }}
          onRefresh={refetch}
          refreshing={isFetching}
          renderItem={({ item: section }) => (
            <View>
              <Text
                style={{ fontFamily: "Urbanist_700Bold" }}
                className="text-[13px] text-[#101828] px-4 mt-2 mb-1"
              >
                {section.title}
              </Text>
              {(section.data || []).map((row, index) => (
                <View key={row.id}>
                  <NotificationRow item={row} />
                  {index < section.data.length - 1 ? (
                    <View className="h-[1px] bg-[#EEF1F4] ml-16 mr-4" />
                  ) : null}
                </View>
              ))}
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center py-20">
              <Ionicons name="notifications-off" size={48} color="#98A2B3" />
              <Text style={{ fontFamily: "Urbanist_400Regular" }} className="text-[#98A2B3] mt-4">
                No notifications yet
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
