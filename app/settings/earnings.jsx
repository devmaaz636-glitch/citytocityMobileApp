import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEarnings, useCashOut } from "../../hooks/useEarnings";

function formatRs(amount) {
  const n = Number(amount) || 0;
  return `Rs ${n.toLocaleString("en-PK")}`;
}

function TeamMemberRow({ item }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F2F4F7",
      }}
    >
      <Image
        source={{ uri: item.avatar }}
        style={{ width: 48, height: 48, borderRadius: 24, marginRight: 14, backgroundColor: "#E4E7EC" }}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 15, color: "#101828" }}>
          {item.name}
        </Text>
        <Text style={{ fontFamily: "Urbanist_400Regular", fontSize: 13, color: "#98A2B3", marginTop: 2 }}>
          {item.platform}
        </Text>
      </View>
      <Text style={{ fontFamily: "Urbanist_600SemiBold", fontSize: 13, color: "#667085" }}>
        {item.date}
      </Text>
    </View>
  );
}

export default function Earnings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    AsyncStorage.getItem("userEmail").then(setUserEmail);
  }, []);

  const { data, isLoading, isError, refetch } = useEarnings(userEmail);
  const cashOut = useCashOut(userEmail);

  const total = data?.totalEarnings ?? 0;
  const team = data?.teamMembers ?? [];

  const handleCashOut = () => {
    if (!total) {
      Alert.alert("No earnings", "You don’t have any earnings to cash out yet.");
      return;
    }

    Alert.alert("Cash Out", `Request cash out of ${formatRs(total)}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        onPress: () => {
          cashOut.mutate(total, {
            onSuccess: () => {
              Alert.alert("Request sent", "Your cash out request is pending review.");
            },
            onError: () => {
              Alert.alert("Error", "Could not submit cash out. Try again.");
            },
          });
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#F2F4F7" }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#F2F4F7" />

      <SafeAreaView edges={["top"]} style={{ backgroundColor: "#F2F4F7" }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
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
              borderRadius: 12,
              backgroundColor: "#E8F8F2",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="arrow-back" size={22} color="#1CBF8E" />
          </TouchableOpacity>

          <Text
            style={{
              flex: 1,
              textAlign: "center",
              fontFamily: "Urbanist_700Bold",
              fontSize: 20,
              color: "#101828",
              marginRight: 42,
            }}
          >
            Earnings
          </Text>
        </View>
      </SafeAreaView>

      <View style={{ alignItems: "center", paddingVertical: 28 }}>
        {isLoading ? (
          <ActivityIndicator size="large" color="#1CBF8E" />
        ) : (
          <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 36, color: "#1CBF8E" }}>
            {formatRs(total)}
          </Text>
        )}
      </View>

      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          paddingTop: 24,
          paddingHorizontal: 20,
          shadowColor: "#101828",
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.08,
          shadowRadius: 16,
          elevation: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "Urbanist_700Bold",
            fontSize: 18,
            color: "#101828",
            marginBottom: 8,
          }}
        >
          Your Team members
        </Text>

        {isError ? (
          <View style={{ alignItems: "center", paddingVertical: 40 }}>
            <Text style={{ fontFamily: "Urbanist_600SemiBold", color: "#F97066", marginBottom: 12 }}>
              Failed to load earnings
            </Text>
            <TouchableOpacity
              onPress={() => refetch()}
              style={{ backgroundColor: "#1CBF8E", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 }}
            >
              <Text style={{ fontFamily: "Urbanist_700Bold", color: "#FFFFFF" }}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={team}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <TeamMemberRow item={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 16, flexGrow: 1 }}
            ListEmptyComponent={
              !isLoading ? (
                <Text
                  style={{
                    textAlign: "center",
                    marginTop: 40,
                    fontFamily: "Urbanist_400Regular",
                    color: "#98A2B3",
                  }}
                >
                  No team members yet. Invite friends from Book and Earn.
                </Text>
              ) : null
            }
          />
        )}

        <TouchableOpacity
          onPress={handleCashOut}
          disabled={cashOut.isPending || isLoading}
          activeOpacity={0.9}
          style={{
            backgroundColor: "#1CBF8E",
            borderRadius: 14,
            paddingVertical: 16,
            alignItems: "center",
            marginBottom: Math.max(insets.bottom, 16) + 8,
            opacity: cashOut.isPending ? 0.7 : 1,
          }}
        >
          {cashOut.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={{ fontFamily: "Urbanist_700Bold", fontSize: 16, color: "#FFFFFF" }}>
              Cash Out
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
