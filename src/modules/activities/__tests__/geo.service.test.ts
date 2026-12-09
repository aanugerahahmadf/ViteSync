import { describe, expect, it } from "@jest/globals";
import { buildSplits } from "../services/geo.service";

describe("GPS splits", () => {
  it("creates a split with its own elapsed duration", () => {
    const points = [
      { latitude: 0, longitude: 0, t: 0 },
      { latitude: 0, longitude: 0.009, t: 60 },
      { latitude: 0, longitude: 0.018, t: 120 },
    ];
    const splits = buildSplits(points, 1_000);
    expect(splits.length).toBeGreaterThanOrEqual(1);
    expect(splits[0]?.durationS).toBeGreaterThan(0);
  });
});
