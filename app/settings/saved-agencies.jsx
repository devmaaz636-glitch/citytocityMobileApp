import { useEffect, useState } from "react";
import { View, Text, FlatList, Image, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { collection, getDocs, query, where, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import SettingsScreenShell, { GREEN } from "../../components/SettingsScreenShell";
import { useAuthSession } from "../../hooks/useAuthSession";
import { NEARBY_AGENCIES } from "../../store/agencies";
import { useRouter } from "expo-router";

export default function SavedAgencies() {
  const router = useRouter();
  const { userEmail, isLoggedIn } = useAuthSession();
  const [agencies, setAgencies] = useState([]);

  useEffect(() => {
    if (!isLoggedIn || !userEmail) {
      setAgencies(NEARBY_AGENCIES.slice(0, 2));
      return;
    }
    const q = query(collection(db, "savedAgencies"), where("userEmail", "==", userEmail));
    getDocs(q)
      .then((snap) => {
        const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAgencies(rows.length ? rows : []);
      })
      .catch(() => setAgencies([]));
  }, [isLoggedIn, userEmail]);

  const remove = async (item) => {
    if (!isLoggedIn) {
      Alert.alert("Sign in required", "Sign in to manage saved agencies.");
      return;
    }
    try {
      await deleteDoc(doc(db, "savedAgencies", item.id));
      setAgencies((prev) => prev.filter((a) => a.id !== item.id));
    } catch {
      Alert.alert("Error", "Could not remove agency.");
    }
  };

  return (
    <SettingsScreenShell
      title="Saved Agencies"
      guestHint={isLoggedIn ? null : "Guest preview · sample agencies shown"}
    >
      <FlatList
        data={agencies}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        ListEmptyComponent={
          <Text style={{ fontFamily: "Urbanist_400Regular", color: "#98A2B3", textAlign: "center", marginTop: 24 }}>
            No saved agencies yet.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/agency/[id]",
                params: { id: item.agencyId || item.id },
              })
            }
            activeOpacity={0.85}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: "#F2F4F7",
            }}
          >
            {item.image ? (
              <Image source={item.image} style={{ width: 56, height: 44, borderRadius: 8, marginRight: 12 }} />
            ) : (
              <View
                style={{
                  width: 56,
                  height: 44,
                  borderRadius: 8,
                  marginRight: 12,
                  backgroundColor: "#E8F8F2",
                }}
              />
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Urbanist_700Bold", color: "#101828" }}>{item.name}</Text>
              <Text style={{ fontFamily: "Urbanist_400Regular", color: "#98A2B3", marginTop: 2 }}>
                {item.city || "Pakistan"}
              </Text>
            </View>
            {isLoggedIn ? (
              <TouchableOpacity onPress={() => remove(item)}>
                <Text style={{ fontFamily: "Urbanist_600SemiBold", color: "#F97066" }}>Remove</Text>
              </TouchableOpacity>
            ) : null}
          </TouchableOpacity>
        )}
      />
    </SettingsScreenShell>
  );
}
