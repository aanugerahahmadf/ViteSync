import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@/lib/auth/SessionProvider";

import {
  deleteHealthMetric,
  latestByMetric,
  listHealthMetrics,
  upsertHealthMetric,
} from "../repositories/health.repository";
import type { HealthMetricInput } from "../types/health.types";

export const healthKeys = {
  all: ["health"] as const,
  list: (userId: string | null) => ["health", "list", userId] as const,
};

export function useHealthMetrics(days = 30) {
  const { userId, status } = useSession();
  return useQuery({
    queryKey: [...healthKeys.list(userId), days],
    queryFn: () => listHealthMetrics(userId as string, days),
    enabled: status === "signedIn" && Boolean(userId),
    select: (data) => ({ metrics: data, latest: latestByMetric(data) }),
  });
}

export function useLogHealthMetric() {
  const { userId } = useSession();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: HealthMetricInput) => {
      if (!userId) throw new Error("not_authenticated");
      return upsertHealthMetric(userId, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
}

export function useDeleteHealthMetric() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHealthMetric(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: healthKeys.all });
    },
  });
}
