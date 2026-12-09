import { generateReport, type ActivitySample, type DailyHealth, type SmartInsightReport, type UserProfile } from "@vitesync/smart-ai";

import type { Activity } from "@/modules/activities/types/activity.types";
import type { HealthMetric } from "@/modules/health/types/health.types";

function toDailyHealth(metrics: HealthMetric[]): DailyHealth[] {
  const byDate = new Map<string, DailyHealth>();
  for (const metric of metrics) {
    const date = metric.recorded_on.slice(0, 10);
    const current = byDate.get(date) ?? { date };
    if (metric.metric === "sleep") current.sleepHours = metric.value;
    if (metric.metric === "resting_hr") current.restingHeartRate = metric.value;
    if (metric.metric === "heart_rate") current.heartRate = metric.value;
    if (metric.metric === "hrv") current.hrv = metric.value;
    if (metric.metric === "spo2") current.spo2 = metric.value;
    if (metric.metric === "steps") current.steps = metric.value;
    if (metric.metric === "calories") current.activeCalories = metric.value;
    if (metric.metric === "water") current.waterMl = metric.value;
    if (metric.metric === "blood_pressure_systolic") current.bloodPressureSystolic = metric.value;
    if (metric.metric === "blood_pressure_diastolic") current.bloodPressureDiastolic = metric.value;
    if (metric.metric === "blood_glucose") current.bloodGlucose = metric.value;
    if (metric.metric === "body_temperature") current.bodyTemperature = metric.value;
    if (metric.metric === "respiratory_rate") current.respiratoryRate = metric.value;
    if (metric.metric === "body_fat") current.bodyFatPercent = metric.value;
    if (metric.metric === "waist") current.waistCm = metric.value;
    byDate.set(date, current);
  }
  return [...byDate.values()].sort((left, right) => left.date.localeCompare(right.date));
}

function toActivities(activities: Activity[]): ActivitySample[] {
  return activities.map((activity) => ({
    date: activity.started_at,
    type: activity.type,
    durationMinutes: Math.max(0, activity.duration_s / 60),
    distanceKm: Math.max(0, activity.distance_m / 1000),
    averageHeartRate: activity.avg_hr ?? undefined,
    elevationGainMeters: activity.elevation_gain_m,
    perceivedExertion: activity.perceived_effort ?? undefined,
  }));
}

function average(values: number[]): number | undefined {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined;
}

/** Adapter boundary: Supabase domain records -> privacy-first local SmartAI engine. */
export function computeSmartInsightReport(
  metrics: HealthMetric[],
  activities: Activity[],
  profile: UserProfile = {},
  now = new Date(),
): SmartInsightReport {
  const health = toDailyHealth(metrics);
  const previous = health.slice(0, -1);
  const inferredProfile: UserProfile = {
    ...profile,
    baselineSleepHours: profile.baselineSleepHours ?? average(previous.flatMap((item) => item.sleepHours === undefined ? [] : [item.sleepHours])),
    baselineHrv: profile.baselineHrv ?? average(previous.flatMap((item) => item.hrv === undefined ? [] : [item.hrv])),
    baselineRestingHeartRate: profile.baselineRestingHeartRate ?? average(previous.flatMap((item) => item.restingHeartRate === undefined ? [] : [item.restingHeartRate])),
  };
  return generateReport(inferredProfile, health.length ? health : [{ date: now.toISOString().slice(0, 10) }], toActivities(activities), now);
}
