import { getSupabase } from "@/lib/supabase";
import type { SymptomCode, SymptomEvent, TriageLevel } from "../types/symptom.types";

export async function listSymptoms(userId: string, days = 90): Promise<SymptomEvent[]> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const { data, error } = await getSupabase()
    .from("health_symptom_events")
    .select("id, user_id, symptom_code, severity, started_at, resolved_at, notes, triage_level, created_at")
    .eq("user_id", userId)
    .gte("started_at", since)
    .order("started_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as SymptomEvent[];
}

export async function createSymptom(input: {
  userId: string;
  symptom: SymptomCode;
  severity: number;
  triage: TriageLevel;
  notes: string;
}): Promise<SymptomEvent> {
  const { data, error } = await getSupabase()
    .from("health_symptom_events")
    .insert({
      user_id: input.userId,
      symptom_code: input.symptom,
      severity: input.severity,
      triage_level: input.triage,
      notes: input.notes,
    })
    .select("id, user_id, symptom_code, severity, started_at, resolved_at, notes, triage_level, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data as SymptomEvent;
}
