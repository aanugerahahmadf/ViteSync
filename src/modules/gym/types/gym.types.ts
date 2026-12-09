export type ExerciseLevel = "beginner" | "intermediate" | "advanced";
export type ExerciseLocation = "home" | "gym" | "outdoor" | "any";
export type Exercise = {
  id: string;
  slug: string;
  name_en: string;
  name_id: string;
  muscle_group: string;
  equipment: string;
  description_en: string;
  description_id: string;
  primary_muscles: string[];
  level: ExerciseLevel;
  movement_pattern: string;
  location: ExerciseLocation;
  instructions: string[];
  safety_notes: string;
};
export type ExerciseFilter = {
  query?: string;
  muscle?: string;
  equipment?: string;
  location?: ExerciseLocation;
  level?: ExerciseLevel;
};
export type WorkoutTemplate = {
  id: string;
  name: string;
  description: string;
  goal: string;
  level: ExerciseLevel;
  duration_minutes: number;
  equipment: string[];
  location: ExerciseLocation;
  is_public: boolean;
};
export type WorkoutTemplateExercise = {
  id: string;
  template_id: string;
  exercise_id: string;
  position: number;
  sets: number;
  reps: number | null;
  work_seconds: number | null;
  rest_seconds: number;
  notes: string;
  tempo?: string;
  rir_target?: number;
  warmup_sets?: number;
  exercise?: Exercise;
};
export type WorkoutSetInput = {
  exercise_id: string;
  set_index: number;
  reps?: number;
  weight_kg?: number;
  rpe?: number;
};

export type WorkoutBlockKind = "warmup" | "main" | "cooldown";

export type WorkoutPlanBlock = {
  kind: WorkoutBlockKind;
  title: string;
  duration_minutes: number;
  exercises: {
    exercise: Exercise;
    sets: number;
    reps: number | null;
    work_seconds: number | null;
    rest_seconds: number;
    coaching_cues: string[];
  }[];
 
};

export type WorkoutPlan = {
  title: string;
  goal: string;
  level: ExerciseLevel;
  duration_minutes: number;
  blocks: WorkoutPlanBlock[];
  safety_notes: string[];
};

export type WorkoutSafetyInput = {
  triageLevel?: "self_care" | "contact_clinician" | "urgent" | "emergency";
  hasChestPain?: boolean;
  hasSevereBreathingDifficulty?: boolean;
  feelsFaint?: boolean;
  painScore?: number;
};
