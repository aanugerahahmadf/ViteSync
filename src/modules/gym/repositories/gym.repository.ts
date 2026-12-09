import { getSupabase } from "@/lib/supabase";
import type { Exercise, ExerciseFilter, WorkoutTemplate, WorkoutTemplateExercise, WorkoutSetInput } from "../types/gym.types";

const EXERCISE_COLUMNS = "id, slug, name_en, name_id, muscle_group, equipment, description_en, description_id, primary_muscles, level, movement_pattern, location, instructions, safety_notes";

export async function listExercises(filter: ExerciseFilter = {}): Promise<Exercise[]> {
  let query = getSupabase().from("exercises").select(EXERCISE_COLUMNS).order("name_en");
  if (filter.muscle) query = query.eq("muscle_group", filter.muscle);
  if (filter.equipment) query = query.eq("equipment", filter.equipment);
  if (filter.location && filter.location !== "any") {
    query = query.in("location", [filter.location, "any"]);
  }
  if (filter.level) query = query.eq("level", filter.level);
  if (filter.query) query = query.or(`name_en.ilike.%${filter.query}%,name_id.ilike.%${filter.query}%`);
  const { data, error } = await query.limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Exercise[];
}

export async function listTemplates(): Promise<WorkoutTemplate[]> {
  const { data, error } = await getSupabase().from("workout_templates").select("id,name,description,goal,level,duration_minutes,equipment,location,is_public").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as WorkoutTemplate[];
}

export async function fetchTemplate(id: string): Promise<{ template: WorkoutTemplate; exercises: WorkoutTemplateExercise[] }> {
  const client = getSupabase();
  const template = await client.from("workout_templates").select("id,name,description,goal,level,duration_minutes,equipment,location,is_public").eq("id", id).single();
  if (template.error) throw new Error(template.error.message);
  const rows = await client.from("workout_template_exercises").select("id,template_id,exercise_id,position,sets,reps,work_seconds,rest_seconds,notes,exercise:exercises(*)").eq("template_id", id).order("position");
  if (rows.error) throw new Error(rows.error.message);
  return { template: template.data as WorkoutTemplate, exercises: (rows.data ?? []) as unknown as WorkoutTemplateExercise[] };
}

export async function startWorkoutSession(userId: string, name: string): Promise<string> {
  const { data, error } = await getSupabase().from("workout_sessions").insert({ user_id: userId, name, started_at: new Date().toISOString() }).select("id").single();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("workout_session_not_created");
  return data.id;
}

export async function logWorkoutSet(sessionId: string, input: WorkoutSetInput): Promise<void> {
  const { error } = await getSupabase().from("workout_sets").upsert({ session_id: sessionId, ...input }, { onConflict: "session_id,set_index" });
  if (error) throw new Error(error.message);
}

export async function finishWorkoutSession(sessionId: string, notes?: string): Promise<void> {
  const { error } = await getSupabase().from("workout_sessions").update({ ended_at: new Date().toISOString(), notes }).eq("id", sessionId);
  if (error) throw new Error(error.message);
}
