import { describe, expect, it } from "@jest/globals";
import { calculateHeartRateZones, estimateActivityCalories } from "../services/training-metrics.service";

describe("training metrics", () => {
  it("creates five ordered heart-rate zones", () => {
    const zones = calculateHeartRateZones(30, 60);
    expect(zones).toHaveLength(5);
    expect(zones[0]?.minBpm).toBeLessThan(zones[4]?.maxBpm ?? 0);
  });

  it("estimates calories only from positive inputs", () => {
    expect(estimateActivityCalories({ weightKg: 70, durationMinutes: 30, met: 6 })).toBeGreaterThan(0);
    expect(estimateActivityCalories({ weightKg: 0, durationMinutes: 30, met: 6 })).toBe(0);
  });
});
