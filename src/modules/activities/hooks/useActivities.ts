import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@/lib/auth/SessionProvider";
import { flushActivityQueue, newActivityId, queueActivity } from "@/lib/offline/activityQueue";

import {
  deleteActivity,
  fetchActivity,
  insertActivity,
  listActivities,
} from "../repositories/activity.repository";
import type { Activity, ActivityInsert } from "../types/activity.types";

export const activityKeys = {
  all: ["activities"] as const,
  list: (userId: string | null) => ["activities", "list", userId] as const,
  detail: (id: string) => ["activities", "detail", id] as const,
};

export function useActivities() {
  const { user, status } = useSession();
  const userId = user?.id ?? null;

  return useQuery({
    queryKey: activityKeys.list(userId),
    queryFn: async () => {
      if (!userId) return [];
      await flushActivityQueue(userId).catch(() => undefined);
      return listActivities(userId);
    },
    enabled: status === "signedIn" && Boolean(userId),
  });
}

export function useActivity(id: string | undefined) {
  return useQuery({
    queryKey: activityKeys.detail(id ?? "missing"),
    queryFn: async () => {
      if (!id) return null;
      return fetchActivity(id);
    },
    enabled: Boolean(id),
  });
}

export function useCreateActivity() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;

  return useMutation({
    mutationFn: async (input: ActivityInsert): Promise<{ activity: Activity | null; queued: boolean; id: string }> => {
      if (!userId) throw new Error("not_authenticated");
      const id = input.id ?? newActivityId();
      const payload = { ...input, id };
      try {
        const activity = await insertActivity(userId, payload);
        return { activity, queued: false, id };
      } catch {
        await queueActivity(userId, payload);
        return { activity: null, queued: true, id };
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: activityKeys.all });
    },
  });
}

export function useDeleteActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteActivity(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: activityKeys.all });
    },
  });
}
