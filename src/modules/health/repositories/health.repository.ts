import { getSupabase } from "@/lib/supabase";
import { daysAgoISODate, toISODate } from "@/lib/format";

import type { HealthMetric, HealthMetricInput } from "../types/health.types";
import { HEALTH_METRIC_UNITS } from "../types/health.types";

const COLUMNS =
  "id, user_id, metric, value, unit, measured_at, source, context, quality, device_name, notes, created_at";

export async function listHealthMetrics(userId: string, days = 30): Promise<HealthMetric[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("health_readings")
    .select(COLUMNS)
    .eq("user_id", userId)
    .gte("measured_at", `${daysAgoISODate(days)}T00:00:00.000Z`)
    .order("measured_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((item) => ({
    ...item,
    recorded_on: item.measured_at.slice(0, 10),
  })) as HealthMetric[];
}

export async function upsertHealthMetric(
  userId: string,
  input: HealthMetricInput,
): Promise<HealthMetric> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("health_readings")
    .insert(
      {
        user_id: userId,
        metric: input.metric,
        value: input.value,
        unit: input.unit ?? HEALTH_METRIC_UNITS[input.metric],
        measured_at: input.measured_at ?? `${input.recorded_on ?? toISODate()}T12:00:00.000Z`,
        source: input.source ?? "manual",
        context: input.context ?? "unknown",
        quality: input.quality ?? 100,
        device_name: input.device_name ?? null,
        notes: input.notes ?? "",
      },
    )
    .select(COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return {
    ...data,
    recorded_on: data.measured_at.slice(0, 10),
  } as HealthMetric;
}

export async function deleteHealthMetric(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("health_readings").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function latestByMetric(metrics: HealthMetric[]): Partial<Record<string, HealthMetric>> {
  const result: Partial<Record<string, HealthMetric>> = {};
  for (const metric of metrics) {
    if (!result[metric.metric]) result[metric.metric] = metric;
  }
  return result;
}
