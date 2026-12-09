import { getSupabase } from "@/lib/supabase";

import type { Activity, ActivityInsert } from "../types/activity.types";

const COLUMNS =
  "id, user_id, type, title, notes, started_at, duration_s, distance_m, elevation_gain_m, avg_hr, calories, perceived_effort, visibility, route, created_at";

export async function listActivities(userId: string, limit = 50): Promise<Activity[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as Activity[];
}

export async function fetchActivity(id: string): Promise<Activity> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("activities")
    .select(COLUMNS)
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data as Activity;
}

export async function insertActivity(
  userId: string,
  input: ActivityInsert,
): Promise<Activity> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("activities")
    .insert({
      ...input,
      user_id: userId,
      elevation_gain_m: input.elevation_gain_m ?? 0,
      visibility: input.visibility ?? "public",
    })
    .select(COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data as Activity;
}

export async function updateActivity(
  id: string,
  patch: Partial<ActivityInsert>,
): Promise<Activity> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("activities")
    .update(patch)
    .eq("id", id)
    .select(COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data as Activity;
}

export async function deleteActivity(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("activities").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
