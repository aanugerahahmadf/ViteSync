import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/lib/auth/SessionProvider";
import { createSymptom, listSymptoms } from "../repositories/symptom.repository";
import type { SymptomCode } from "../types/symptom.types";

const symptomKeys = { all: ["health", "symptoms"] as const };

export function useSymptoms(days = 90) {
  const { userId, status } = useSession();
  return useQuery({
    queryKey: [...symptomKeys.all, userId, days],
    queryFn: () => listSymptoms(userId as string, days),
    enabled: status === "signedIn" && Boolean(userId),
  });
}

export function useCreateSymptom() {
  const { userId } = useSession();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { symptom: SymptomCode; severity: number; triage: "self_care" | "contact_clinician" | "urgent" | "emergency"; notes: string }) => {
      if (!userId) throw new Error("not_authenticated");
      return createSymptom({ ...input, userId });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: symptomKeys.all }),
  });
}
