import type { HealthMetric } from "@/modules/health/types/health.types";

import type {
  Readiness,
  ReadinessComponent,
  ReadinessRecommendation,
} from "../types/insight.types";

type ActivityLike = { started_at: string; duration_s: number };

const DAY_MS = 86_400_000;

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, value));
}

function latestMetric(metrics: HealthMetric[], kind: HealthMetric["metric"]): HealthMetric | null {
  let found: HealthMetric | null = null;
  for (const metric of metrics) {
    if (metric.metric !== kind) continue;
    if (!found || metric.recorded_on > found.recorded_on) found = metric;
  }
  return found;
}

/**
 * Readiness is a transparent weighted average of four signals the user can
 * understand: sleep, HRV, resting heart rate and training load.
 * It never claims a medical diagnosis; the UI always shows a disclaimer.
 */
export function computeReadiness(
  metrics: HealthMetric[],
  activities: ActivityLike[],
  now = new Date(),
): Readiness {
  const sleep = latestMetric(metrics, "sleep");
  const hrv = latestMetric(metrics, "hrv");
  const restingHr = latestMetric(metrics, "resting_hr");

  const nowMs = now.getTime();
  const within = (days: number) =>
    activities.filter((activity) => {
      const time = new Date(activity.started_at).getTime();
      return Number.isFinite(time) && time >= nowMs - days * DAY_MS && time <= nowMs;
    });

  const acuteMinutes = Math.round(
    within(7).reduce((total, activity) => total + Math.max(0, activity.duration_s), 0) / 60,
  );
  const chronicMinutes = Math.round(
    within(28).reduce((total, activity) => total + Math.max(0, activity.duration_s), 0) / 60 / 4,
  );
  const loadRatio = chronicMinutes > 0 ? acuteMinutes / chronicMinutes : null;

  const components: ReadinessComponent[] = [];

  const sleepHours = sleep ? Number(sleep.value) : null;
  components.push({
    key: "sleep",
    labelKey: "insights:sleep",
    value: sleepHours,
    display: sleepHours != null ? `${sleepHours.toFixed(1)} h` : "—",
    score: sleepHours != null ? clamp(100 - Math.abs(sleepHours - 8) * 20) : null,
  });

  const hrvValue = hrv ? Number(hrv.value) : null;
  components.push({
    key: "hrv",
    labelKey: "insights:hrv",
    value: hrvValue,
    display: hrvValue != null ? `${Math.round(hrvValue)} ms` : "—",
    score: hrvValue != null ? clamp(((hrvValue - 20) / 60) * 70 + 30) : null,
  });

  const rhrValue = restingHr ? Number(restingHr.value) : null;
  components.push({
    key: "restingHr",
    labelKey: "insights:restingHr",
    value: rhrValue,
    display: rhrValue != null ? `${Math.round(rhrValue)} bpm` : "—",
    score: rhrValue != null ? clamp(100 - (rhrValue - 50) * 2.5) : null,
  });

  components.push({
    key: "load",
    labelKey: "insights:load",
    value: loadRatio,
    display: loadRatio != null ? `${loadRatio.toFixed(2)}×` : "—",
    score: loadRatio != null ? clamp(100 - Math.abs(loadRatio - 1) * 50) : null,
  });

  const available = components.filter(
    (component): component is ReadinessComponent & { score: number } => component.score != null,
  );

  // Two signals is the minimum needed to say something honest.
  if (available.length < 2) {
    return {
      ready: false,
      score: 0,
      components,
      recommendation: "easy",
      recommendationKey: "insights:recommendationEasy",
      loadRatio,
      acuteMinutes,
      chronicMinutes,
      updatedAt: now.toISOString(),
    };
  }

  const weights: Record<string, number> = { sleep: 0.3, hrv: 0.3, restingHr: 0.2, load: 0.2 };
  const totalWeight = available.reduce((sum, component) => sum + (weights[component.key] ?? 0), 0);
  const score = Math.round(
    available.reduce(
      (sum, component) => sum + component.score * (weights[component.key] ?? 0),
      0,
    ) / (totalWeight || 1),
  );

  const recommendation: ReadinessRecommendation =
    score >= 80 ? "hard" : score >= 60 ? "moderate" : score >= 40 ? "easy" : "rest";

  const recommendationKey = {
    hard: "insights:recommendationHard",
    moderate: "insights:recommendationModerate",
    easy: "insights:recommendationEasy",
    rest: "insights:recommendationRest",
  }[recommendation];

  return {
    ready: true,
    score,
    components,
    recommendation,
    recommendationKey,
    loadRatio,
    acuteMinutes,
    chronicMinutes,
    updatedAt: now.toISOString(),
  };
}
