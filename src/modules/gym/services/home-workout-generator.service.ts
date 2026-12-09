import type { Exercise, ExerciseFilter } from "../types/gym.types";

export function buildHomeWorkout(exercises: Exercise[], filter: ExerciseFilter & { durationMinutes: number; focus?: string }): Exercise[] {
  const eligible = exercises.filter((exercise) =>
    (!filter.location || exercise.location === filter.location || exercise.location === "any") &&
    (!filter.level || exercise.level === filter.level) &&
    (!filter.equipment || exercise.equipment === "bodyweight" || exercise.equipment === filter.equipment) &&
    (!filter.focus || exercise.muscle_group === filter.focus),
  );
  const limit = Math.max(3, Math.min(10, Math.floor(filter.durationMinutes / 6)));
  const seen = new Set<string>();
  return eligible.filter((exercise) => { if (seen.has(exercise.muscle_group)) return false; seen.add(exercise.muscle_group); return true; }).slice(0, limit);
}
