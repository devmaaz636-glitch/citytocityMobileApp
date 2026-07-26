import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

/**
 * Guest = no userEmail in AsyncStorage (or isGuest flag).
 * Logged-in = userEmail present.
 */
export function useAuthSession() {
  const [userEmail, setUserEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [email, guestFlag] = await AsyncStorage.multiGet(["userEmail", "isGuest"]);
        const userEmailValue = email[1];
        const guest = guestFlag[1] === "true" || !userEmailValue;
        if (!mounted) return;
        setUserEmail(userEmailValue);
        setIsGuest(guest);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { userEmail, isGuest, loading, isLoggedIn: !isGuest && Boolean(userEmail) };
}
