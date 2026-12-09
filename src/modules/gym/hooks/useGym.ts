import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/lib/auth/SessionProvider";
import { finishWorkoutSession, listExercises, listTemplates, logWorkoutSet, startWorkoutSession } from "../repositories/gym.repository";
import type { ExerciseFilter, WorkoutSetInput } from "../types/gym.types";

export const gymKeys = { all: ["gym"] as const, exercises: (filter: ExerciseFilter) => ["gym", "exercises", filter] as const, templates: ["gym", "templates"] as const };
export function useExercises(filter: ExerciseFilter = {}) { return useQuery({ queryKey: gymKeys.exercises(filter), queryFn: () => listExercises(filter) }); }
export function useWorkoutTemplates() { return useQuery({ queryKey: gymKeys.templates, queryFn: listTemplates }); }
export function useStartWorkout() {
  const { userId } = useSession();
  return useMutation({ mutationFn: async (name: string) => { if (!userId) throw new Error("not_authenticated"); return startWorkoutSession(userId, name); } });
}
export function useWorkoutLogger(sessionId: string) {
  const client = useQueryClient();
  return {
    logSet: useMutation({ mutationFn: (input: WorkoutSetInput) => logWorkoutSet(sessionId, input) }),
    finish: useMutation({ mutationFn: (notes?: string) => finishWorkoutSession(sessionId, notes), onSuccess: () => void client.invalidateQueries({ queryKey: gymKeys.all }) }),
  };
}
