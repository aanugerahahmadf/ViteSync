import { getSupabase } from "@/lib/supabase";
import { daysAgoISODate, toISODate } from "@/lib/format";

import type { HealthMetric, HealthMetricInput } from "../types/health.types";
import { HEALTH_METRIC_UNITS } from "../types/health.types";

const COLUMNS = "id, user_id, metric, value, unit, recorded_on, created_at";

export async function listHealthMetrics(userId: string, days = 30): Promise<HealthMetric[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("health_metrics")
    .select(COLUMNS)
    .eq("user_id", userId)
    .gte("recorded_on", daysAgoISODate(days))
    .order("recorded_on", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as HealthMetric[];
}

export async function upsertHealthMetric(
  userId: string,
  input: HealthMetricInput,
): Promise<HealthMetric> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("health_metrics")
    .upsert(
      {
        user_id: userId,
        metric: input.metric,
        value: input.value,
        unit: input.unit ?? HEALTH_METRIC_UNITS[input.metric],
        recorded_on: input.recorded_on ?? toISODate(),
      },
      { onConflict: "user_id,metric,recorded_on" },
    )
    .select(COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data as HealthMetric;
}

export async function deleteHealthMetric(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("health_metrics").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function latestByMetric(metrics: HealthMetric[]): Partial<Record<string, HealthMetric>> {
  const result: Partial<Record<string, HealthMetric>> = {};
  for (const metric of metrics) {
    if (!result[metric.metric]) result[metric.metric] = metric;
  }
  return result;
}
