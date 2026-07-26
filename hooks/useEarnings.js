import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchEarnings, requestCashOut } from "../services/earningsService";

export function useEarnings(userEmail) {
  return useQuery({
    queryKey: ["earnings", userEmail || "guest"],
    queryFn: () => fetchEarnings(userEmail),
  });
}

export function useCashOut(userEmail) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (amount) => requestCashOut(userEmail, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["earnings", userEmail || "guest"] });
    },
  });
}
