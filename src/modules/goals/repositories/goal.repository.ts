import { getSupabase } from "@/lib/supabase";

import type { Goal, GoalInput } from "../types/goal.types";

const COLUMNS = "id, user_id, kind, target, period, created_at";

export async function listGoals(userId: string): Promise<Goal[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("goals")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Goal[];
}

export async function createGoal(userId: string, input: GoalInput): Promise<Goal> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("goals")
    .insert({
      user_id: userId,
      kind: input.kind,
      target: input.target,
      period: input.period ?? "weekly",
    })
    .select(COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data as Goal;
}

export async function deleteGoal(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("goals").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
