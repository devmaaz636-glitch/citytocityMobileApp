import { useEffect, useState } from "react";
import { Text, TouchableOpacity, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../config/firebaseConfig";
import SettingsScreenShell, { InfoCard, GREEN } from "../../components/SettingsScreenShell";
import { useAuthSession } from "../../hooks/useAuthSession";
import { useRouter } from "expo-router";

export default function Wallet() {
  const router = useRouter();
  const { userEmail, isLoggedIn } = useAuthSession();
  const [balance, setBalance] = useState(0);

  useEffect(() => {
    if (!isLoggedIn || !userEmail) {
      setBalance(0);
      return;
    }
    const id = userEmail.replace(/[^a-zA-Z0-9]/g, "_");
    getDoc(doc(db, "wallets", id))
      .then((snap) => {
        if (snap.exists()) setBalance(Number(snap.data().balance) || 0);
        else {
          setDoc(doc(db, "wallets", id), {
            userEmail,
            balance: 0,
            updatedAt: new Date().toISOString(),
          });
          setBalance(0);
        }
      })
      .catch(() => setBalance(0));
  }, [isLoggedIn, userEmail]);

  return (
    <SettingsScreenShell
      title="Wallet"
      guestHint={isLoggedIn ? null : "Guest preview · wallet balance is locked until you sign in"}
    >
      <InfoCard label="Available balance" value={`Rs ${(isLoggedIn ? balance : 0).toLocaleString()}`} />
      <TouchableOpacity
        onPress={() => {
          if (!isLoggedIn) {
            Alert.alert("Sign in required", "Sign in to cash out or top up your wallet.", [
              { text: "Cancel", style: "cancel" },
              { text: "Sign in", onPress: () => router.push("/signin") },
            ]);
            return;
          }
          router.push("/settings/earnings");
        }}
        activeOpacity={0.9}
        style={{
          backgroundColor: GREEN,
          borderRadius: 14,
          paddingVertical: 14,
          alignItems: "center",
          marginTop: 8,
        }}
      >
        <Text style={{ fontFamily: "Urbanist_700Bold", color: "#FFF", fontSize: 15 }}>
          Go to Earnings / Cash Out
        </Text>
      </TouchableOpacity>
    </SettingsScreenShell>
  );
}
