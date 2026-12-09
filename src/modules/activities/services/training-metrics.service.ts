export type HeartRateZone = {
  zone: 1 | 2 | 3 | 4 | 5;
  minBpm: number;
  maxBpm: number;
  purpose: "recovery" | "aerobic_base" | "tempo" | "threshold" | "maximum";
};

export function calculateHeartRateZones(age: number, restingHeartRate?: number): HeartRateZone[] {
  const max = Math.round(208 - 0.7 * age);
  const resting = Math.max(0, restingHeartRate ?? 0);
  const reserve = Math.max(1, max - resting);
  const purpose: HeartRateZone["purpose"][] = [
    "recovery",
    "aerobic_base",
    "tempo",
    "threshold",
    "maximum",
  ];
  return purpose.map((name, index) => ({
    zone: (index + 1) as HeartRateZone["zone"],
    minBpm: Math.round(resting + reserve * (0.5 + index * 0.1)),
    maxBpm: Math.round(resting + reserve * (0.6 + index * 0.1)),
    purpose: name,
  }));
}

export function estimateActivityCalories(input: {
  weightKg: number;
  durationMinutes: number;
  met: number;
}): number {
  if (input.weightKg <= 0 || input.durationMinutes <= 0 || input.met <= 0) return 0;
  return Math.round((input.met * 3.5 * input.weightKg * input.durationMinutes) / 200);
}

export function classifyRunningIntensity(input: {
  averageHeartRate?: number;
  maxHeartRate: number;
  distanceM: number;
  durationS: number;
}): "easy" | "moderate" | "hard" | "unknown" {
  if (input.averageHeartRate == null || input.maxHeartRate <= 0) return "unknown";
  const ratio = input.averageHeartRate / input.maxHeartRate;
  if (ratio < 0.7) return "easy";
  if (ratio < 0.82) return "moderate";
  return "hard";
}
