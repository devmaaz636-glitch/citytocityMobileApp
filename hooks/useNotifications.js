import { useQuery } from "@tanstack/react-query";
import { fetchUserNotifications } from "../services/notificationsService";

export function useNotifications(userEmail, isGuest) {
  return useQuery({
    queryKey: ["notifications", userEmail || "guest", isGuest],
    queryFn: () => fetchUserNotifications(isGuest ? null : userEmail),
  });
}
