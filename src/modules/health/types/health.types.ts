export type HealthMetricKind =
  | "weight"
  | "sleep"
  | "water"
  | "resting_hr"
  | "hrv"
  | "spo2"
  | "steps"
  | "calories"
  | "blood_pressure_systolic"
  | "blood_pressure_diastolic";

export type HealthMetric = {
  id: string;
  user_id: string;
  metric: HealthMetricKind;
  value: number;
  unit: string;
  recorded_on: string;
  created_at: string;
};

export type HealthMetricInput = {
  metric: HealthMetricKind;
  value: number;
  unit?: string;
  recorded_on?: string;
};

export const HEALTH_METRICS: HealthMetricKind[] = [
  "weight",
  "sleep",
  "water",
  "resting_hr",
  "hrv",
  "spo2",
  "steps",
  "calories",
  "blood_pressure_systolic",
  "blood_pressure_diastolic",
];

export const HEALTH_METRIC_UNITS: Record<HealthMetricKind, string> = {
  weight: "kg",
  sleep: "h",
  water: "ml",
  resting_hr: "bpm",
  hrv: "ms",
  spo2: "%",
  steps: "steps",
  calories: "kcal",
  blood_pressure_systolic: "mmHg",
  blood_pressure_diastolic: "mmHg",
};

/** Translation key under the `health` namespace for each metric label. */
export const HEALTH_METRIC_LABEL_KEYS: Record<HealthMetricKind, string> = {
  weight: "health:weight",
  sleep: "health:sleep",
  water: "health:water",
  resting_hr: "health:heartRate",
  hrv: "health:hrv",
  spo2: "health:spo2",
  steps: "health:steps",
  calories: "health:calories",
  blood_pressure_systolic: "health:bloodPressure",
  blood_pressure_diastolic: "health:bloodPressure",
};
