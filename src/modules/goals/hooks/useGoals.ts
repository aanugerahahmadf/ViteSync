import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@/lib/auth/SessionProvider";

import { createGoal, deleteGoal, listGoals } from "../repositories/goal.repository";
import type { GoalInput } from "../types/goal.types";

export const goalKeys = {
  all: ["goals"] as const,
  list: (userId: string | null) => ["goals", "list", userId] as const,
};

export function useGoals() {
  const { userId, status } = useSession();
  return useQuery({
    queryKey: goalKeys.list(userId),
    queryFn: () => listGoals(userId as string),
    enabled: status === "signedIn" && Boolean(userId),
  });
}

export function useCreateGoal() {
  const { userId } = useSession();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: GoalInput) => {
      if (!userId) throw new Error("not_authenticated");
      return createGoal(userId, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: goalKeys.all });
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteGoal(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: goalKeys.all });
    },
  });
}
