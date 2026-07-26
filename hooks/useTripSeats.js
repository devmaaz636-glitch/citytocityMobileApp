import { useQuery } from "@tanstack/react-query";
import { fetchTripSeats } from "../services/seatsService";

export function useTripSeats({ agencyId, date, from, to, time, enabled = true }) {
  return useQuery({
    queryKey: ["tripSeats", agencyId, date, from, to, time],
    queryFn: () => fetchTripSeats({ agencyId, date, from, to, time }),
    enabled: Boolean(enabled && agencyId),
  });
}
