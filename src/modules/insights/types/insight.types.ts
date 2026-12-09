export type ReadinessComponentKey = "sleep" | "hrv" | "restingHr" | "load";

export type ReadinessComponent = {
  key: ReadinessComponentKey;
  /** Translation key inside the `insights` namespace. */
  labelKey: string;
  /** Raw value in its own unit, or null when there is no data. */
  value: number | null;
  /** Localized display value, e.g. "7.5 h". */
  display: string;
  /** Normalized 0-100 contribution, or null when not available. */
  score: number | null;
};

export type ReadinessRecommendation = "rest" | "easy" | "moderate" | "hard";

export type Readiness = {
  ready: boolean;
  score: number;
  components: ReadinessComponent[];
  recommendation: ReadinessRecommendation;
  /** Translation key inside the `insights` namespace. */
  recommendationKey: string;
  /** Acute (7 day) to chronic (28 day) training load ratio. */
  loadRatio: number | null;
  acuteMinutes: number;
  chronicMinutes: number;
  updatedAt: string;
};
