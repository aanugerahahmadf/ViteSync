import type {
  Exercise,
  ExerciseLevel,
  WorkoutPlan,
  WorkoutPlanBlock,
  WorkoutSafetyInput,
} from "../types/gym.types";

export type WorkoutSafetyResult =
  | { status: "blocked"; reason: "emergency_symptom" | "severe_pain"; message: string }
  | { status: "caution"; reason: "clinician_review" | "pain"; message: string }
  | { status: "ready"; message: string };

export function evaluateWorkoutSafety(input: WorkoutSafetyInput): WorkoutSafetyResult {
  if (
    input.triageLevel === "emergency" ||
    input.hasChestPain ||
    input.hasSevereBreathingDifficulty ||
    input.feelsFaint
  ) {
    return {
      status: "blocked",
      reason: "emergency_symptom",
      message: "Stop exercise and seek urgent medical help.",
    };
  }
  if ((input.painScore ?? 0) >= 8) {
    return { status: "blocked", reason: "severe_pain", message: "Do not exercise through severe pain." };
  }
  if (input.triageLevel === "urgent" || input.triageLevel === "contact_clinician" || (input.painScore ?? 0) >= 5) {
    return {
      status: "caution",
      reason: input.painScore && input.painScore >= 5 ? "pain" : "clinician_review",
      message: "Use a low-intensity session only after considering professional advice.",
    };
  }
  return { status: "ready", message: "Start gradually and stop if symptoms appear or worsen." };
}

function selectExercises(exercises: Exercise[], level: ExerciseLevel, location: "home" | "gym") {
  return exercises
    .filter((exercise) => exercise.level === level && (exercise.location === location || exercise.location === "any"))
    .filter((exercise, index, list) => list.findIndex((item) => item.muscle_group === exercise.muscle_group) === index)
    .slice(0, 6);
}

export function buildWorkoutPlan(
  exercises: Exercise[],
  options: { durationMinutes: number; level: ExerciseLevel; location: "home" | "gym"; goal: string },
): WorkoutPlan {
  const duration = Math.max(10, Math.min(180, Math.round(options.durationMinutes)));
  const warmupMinutes = Math.min(10, Math.max(5, Math.round(duration * 0.15)));
  const cooldownMinutes = Math.min(10, Math.max(5, Math.round(duration * 0.1)));
  const mainMinutes = Math.max(5, duration - warmupMinutes - cooldownMinutes);
  const selected = selectExercises(exercises, options.level, options.location);
  const exercisesPerBlock = selected.map((exercise) => ({
    exercise,
    sets: options.location === "gym" ? 3 : 2,
    reps: 10,
    work_seconds: null,
    rest_seconds: options.location === "gym" ? 90 : 60,
    coaching_cues: [
      "Gunakan rentang gerak yang dapat dikendalikan.",
      "Hentikan set bila teknik memburuk atau muncul nyeri tajam.",
    ],
  }));
  const blocks: WorkoutPlanBlock[] = [
    {
      kind: "warmup",
      title: "Warm-up",
      duration_minutes: warmupMinutes,
      exercises: [],
    },
    {
      kind: "main",
      title: options.goal,
      duration_minutes: mainMinutes,
      exercises: exercisesPerBlock,
    },
    {
      kind: "cooldown",
      title: "Cool-down",
      duration_minutes: cooldownMinutes,
      exercises: [],
    },
  ];
  return {
    title: `${options.location === "home" ? "Home" : "Gym"} workout: ${options.goal}`,
    goal: options.goal,
    level: options.level,
    duration_minutes: duration,
    blocks,
    safety_notes: [
      "Aplikasi ini bukan alat diagnosis medis.",
      "Jangan berlatih bila mengalami nyeri dada, sesak berat, pingsan, atau gejala yang memburuk.",
      "Beban dan intensitas harus disesuaikan dengan kemampuan serta arahan tenaga kesehatan.",
    ],
  };
}
