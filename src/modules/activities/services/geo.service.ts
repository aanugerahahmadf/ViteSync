import type { ActivitySplit, ActivitySummary, Activity, RoutePoint } from "../types/activity.types";

const EARTH_RADIUS_M = 6_371_000;
const MAX_ACCURACY_M = 35;

export function haversineMeters(a: RoutePoint, b: RoutePoint): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Accept a GPS fix only when it is accurate and does not jump.
 * A jump is a speed above 12 m/s (about 43 km/h) while running or walking.
 */
export function acceptPoint(
  previous: RoutePoint | null,
  next: RoutePoint,
  accuracy: number | null | undefined,
  maxSpeedMps = 12,
): boolean {
  if (accuracy != null && accuracy > MAX_ACCURACY_M) return false;
  if (!previous) return true;
  if (next.t <= previous.t) return false;
  const distance = haversineMeters(previous, next);
  const speed = distance / (next.t - previous.t);
  return speed <= maxSpeedMps;
}

export function totalDistance(points: RoutePoint[]): number {
  let sum = 0;
  for (let index = 1; index < points.length; index += 1) {
    sum += haversineMeters(points[index - 1], points[index]);
  }
  return sum;
}

/**
 * Build 1 km splits from timestamped route points.
 * Splits are computed from real samples, not from an average pace.
 */
export function buildSplits(points: RoutePoint[], km = 1000): ActivitySplit[] {
  if (points.length < 2) return [];
  const splits: ActivitySplit[] = [];
  let legStart = points[0];
  let legDistance = 0;
  let splitIndex = 1;

  for (let index = 1; index < points.length; index += 1) {
    const current = points[index];
    const segment = haversineMeters(legStart, current);
    legDistance += segment;
    legStart = current;

    while (legDistance >= km) {
      splits.push({
        index: splitIndex,
        distanceM: km,
        durationS: Math.max(1, current.t - (points[0]?.t ?? 0)),
        paceSPerKm: Math.max(1, current.t - (points[0]?.t ?? 0)),
      });
      splitIndex += 1;
      legDistance -= km;
    }
  }

  if (legDistance > 20) {
    const last = points[points.length - 1];
    const previousSplit = splits[splits.length - 1];
    const duration = Math.max(1, (last.t - (points[0]?.t ?? 0)) - (previousSplit?.durationS ?? 0));
    splits.push({
      index: splitIndex,
      distanceM: Math.round(legDistance),
      durationS: duration,
      paceSPerKm: Math.round((duration / legDistance) * km),
    });
  }

  return splits;
}

export function paceSecondsPerKm(distanceM: number, durationS: number): number {
  if (distanceM <= 0 || durationS <= 0) return 0;
  return (durationS / distanceM) * 1000;
}

export function summarizeActivities(activities: Activity[]): ActivitySummary {
  const count = activities.length;
  const distanceM = activities.reduce((sum, item) => sum + Number(item.distance_m ?? 0), 0);
  const durationS = activities.reduce((sum, item) => sum + Number(item.duration_s ?? 0), 0);
  return { count, distanceM, durationS, avgPaceSPerKm: paceSecondsPerKm(distanceM, durationS) };
}

/** Elevation gain from GPS altitude if available; otherwise 0. */
export function elevationGain(altitudes: (number | null)[]): number {
  let gain = 0;
  for (let index = 1; index < altitudes.length; index += 1) {
    const previous = altitudes[index - 1];
    const current = altitudes[index];
    if (previous == null || current == null) continue;
    const delta = current - previous;
    if (delta > 1) gain += delta;
  }
  return Math.round(gain);
}
