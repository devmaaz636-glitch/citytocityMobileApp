import { useQuery } from "@tanstack/react-query";
import { fetchUserBookings } from "../services/bookingsService";

export function useBookings(userEmail, isGuest) {
  return useQuery({
    queryKey: ["bookings", userEmail || "guest", isGuest],
    queryFn: () => fetchUserBookings(isGuest ? null : userEmail),
  });
}
