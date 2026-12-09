import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@/lib/auth/SessionProvider";

import { ensureProfile, updateProfile } from "../repositories/profile.repository";
import type { ProfileUpdate } from "../types/profile.types";

export const profileKeys = {
  all: ["profile"] as const,
  detail: (userId: string | null) => ["profile", userId] as const,
};

export function useProfile() {
  const { user, status } = useSession();
  const userId = user?.id ?? null;

  return useQuery({
    queryKey: profileKeys.detail(userId),
    queryFn: async () => {
      if (!userId) return null;
      return ensureProfile(userId, user?.fullName ?? null);
    },
    enabled: status === "signedIn" && Boolean(userId),
  });
}

export function useUpdateProfile() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;

  return useMutation({
    mutationFn: async (patch: ProfileUpdate) => {
      if (!userId) throw new Error("not_authenticated");
      return updateProfile(userId, patch);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(profileKeys.detail(userId), data);
      void queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
}

export function useRefreshProfile() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: profileKeys.detail(user?.id ?? null) });
}
