export type HealthMetricKind =
  | "weight"
  | "sleep"
  | "water"
  | "resting_hr"
  | "heart_rate"
  | "hrv"
  | "spo2"
  | "steps"
  | "calories"
  | "active_minutes"
  | "distance"
  | "floors_climbed"
  | "blood_pressure_systolic"
  | "blood_pressure_diastolic"
  | "blood_glucose"
  | "body_temperature"
  | "respiratory_rate"
  | "body_fat"
  | "waist"
  | "mood"
  | "stress";

export type HealthReadingSource =
  | "manual"
  | "apple_health"
  | "health_connect"
  | "wearable"
  | "ble"
  | "import";

export type HealthReadingContext =
  | "unknown"
  | "resting"
  | "during_exercise"
  | "fasting"
  | "before_meal"
  | "after_meal"
  | "bedtime"
  | "waking";

export type HealthMetric = {
  id: string;
  user_id: string;
  metric: HealthMetricKind;
  value: number;
  unit: string;
  recorded_on: string;
  measured_at: string;
  source: HealthReadingSource;
  context: HealthReadingContext;
  quality: number | null;
  device_name: string | null;
  notes: string;
  created_at: string;
};

export type HealthMetricInput = {
  metric: HealthMetricKind;
  value: number;
  unit?: string;
  recorded_on?: string;
  measured_at?: string;
  source?: HealthReadingSource;
  context?: HealthReadingContext;
  quality?: number;
  device_name?: string;
  notes?: string;
};

export const HEALTH_METRICS: HealthMetricKind[] = [
  "weight",
  "sleep",
  "water",
  "resting_hr",
  "heart_rate",
  "hrv",
  "spo2",
  "steps",
  "calories",
  "active_minutes",
  "distance",
  "floors_climbed",
  "blood_pressure_systolic",
  "blood_pressure_diastolic",
  "blood_glucose",
  "body_temperature",
  "respiratory_rate",
  "body_fat",
  "waist",
  "mood",
  "stress",
];

export const HEALTH_METRIC_UNITS: Record<HealthMetricKind, string> = {
  weight: "kg",
  sleep: "h",
  water: "ml",
  resting_hr: "bpm",
  heart_rate: "bpm",
  hrv: "ms",
  spo2: "%",
  steps: "steps",
  calories: "kcal",
  active_minutes: "min",
  distance: "km",
  floors_climbed: "floors",
  blood_pressure_systolic: "mmHg",
  blood_pressure_diastolic: "mmHg",
  blood_glucose: "mg/dL",
  body_temperature: "°C",
  respiratory_rate: "breaths/min",
  body_fat: "%",
  waist: "cm",
  mood: "/5",
  stress: "/5",
};

export const HEALTH_METRIC_RANGES: Record<HealthMetricKind, { min: number; max: number }> = {
  weight: { min: 1, max: 500 },
  sleep: { min: 0, max: 24 },
  water: { min: 0, max: 20_000 },
  resting_hr: { min: 20, max: 240 },
  heart_rate: { min: 20, max: 260 },
  hrv: { min: 0, max: 500 },
  spo2: { min: 50, max: 100 },
  steps: { min: 0, max: 200_000 },
  calories: { min: 0, max: 20_000 },
  active_minutes: { min: 0, max: 1_440 },
  distance: { min: 0, max: 2_000 },
  floors_climbed: { min: 0, max: 500 },
  blood_pressure_systolic: { min: 40, max: 300 },
  blood_pressure_diastolic: { min: 20, max: 200 },
  blood_glucose: { min: 10, max: 1_000 },
  body_temperature: { min: 25, max: 45 },
  respiratory_rate: { min: 1, max: 100 },
  body_fat: { min: 1, max: 80 },
  waist: { min: 20, max: 300 },
  mood: { min: 1, max: 5 },
  stress: { min: 1, max: 5 },
};

/** Translation key under the `health` namespace for each metric label. */
export const HEALTH_METRIC_LABEL_KEYS: Record<HealthMetricKind, string> = {
  weight: "health:weight",
  sleep: "health:sleep",
  water: "health:water",
  resting_hr: "health:heartRate",
  heart_rate: "health:heartRateLive",
  hrv: "health:hrv",
  spo2: "health:spo2",
  steps: "health:steps",
  calories: "health:calories",
  active_minutes: "health:activeMinutes",
  distance: "health:distance",
  floors_climbed: "health:floorsClimbed",
  blood_pressure_systolic: "health:bloodPressure",
  blood_pressure_diastolic: "health:bloodPressure",
  blood_glucose: "health:bloodGlucose",
  body_temperature: "health:bodyTemperature",
  respiratory_rate: "health:respiratoryRate",
  body_fat: "health:bodyFat",
  waist: "health:waist",
  mood: "health:mood",
  stress: "health:stress",
};
