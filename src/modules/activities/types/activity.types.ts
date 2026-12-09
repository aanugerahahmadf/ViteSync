export type ActivityType =
  | "run"
  | "trail_run"
  | "walk"
  | "hike"
  | "ride"
  | "mountain_bike"
  | "swim"
  | "gym"
  | "hiit"
  | "yoga"
  | "rowing"
  | "other";

export type ActivityVisibility = "public" | "followers" | "private";

export type RoutePoint = {
  latitude: number;
  longitude: number;
  /** Seconds since the recording started. */
  t: number;
  altitude_m?: number | null;
  accuracy_m?: number | null;
  speed_mps?: number | null;
};

export type Activity = {
  id: string;
  user_id: string;
  type: ActivityType;
  title: string;
  notes: string | null;
  started_at: string;
  duration_s: number;
  distance_m: number;
  elevation_gain_m: number;
  avg_hr: number | null;
  calories: number | null;
  perceived_effort: number | null;
  visibility: ActivityVisibility;
  route: { points: RoutePoint[] } | null;
  created_at: string;
};

export type ActivityInsert = {
  id?: string;
  type: ActivityType;
  title: string;
  notes?: string | null;
  started_at: string;
  duration_s: number;
  distance_m: number;
  elevation_gain_m?: number;
  avg_hr?: number | null;
  calories?: number | null;
  perceived_effort?: number | null;
  visibility?: ActivityVisibility;
  route?: { points: RoutePoint[] } | null;
};

export type ActivitySplit = {
  index: number;
  distanceM: number;
  durationS: number;
  paceSPerKm: number;
};

export type ActivitySummary = {
  count: number;
  distanceM: number;
  durationS: number;
  avgPaceSPerKm: number;
};

export const ACTIVITY_TYPES: ActivityType[] = [
  "run",
  "trail_run",
  "walk",
  "hike",
  "ride",
  "mountain_bike",
  "swim",
  "gym",
  "hiit",
  "yoga",
  "rowing",
  "other",
];

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, { id: string; en: string; icon: string }> = {
  run: { id: "Lari", en: "Run", icon: "walk" },
  trail_run: { id: "Trail Run", en: "Trail run", icon: "trail-sign" },
  walk: { id: "Jalan", en: "Walk", icon: "footsteps" },
  hike: { id: "Hiking", en: "Hike", icon: "map" },
  ride: { id: "Sepeda", en: "Ride", icon: "bicycle" },
  mountain_bike: { id: "Sepeda Gunung", en: "Mountain bike", icon: "bicycle" },
  swim: { id: "Renang", en: "Swim", icon: "water" },
  gym: { id: "Gym", en: "Gym", icon: "barbell" },
  hiit: { id: "HIIT", en: "HIIT", icon: "flash" },
  yoga: { id: "Yoga", en: "Yoga", icon: "body" },
  rowing: { id: "Dayung", en: "Rowing", icon: "boat" },
  other: { id: "Lainnya", en: "Other", icon: "ellipsis-horizontal" },
};

export function activityLabel(type: ActivityType, locale: "id" | "en"): string {
  return ACTIVITY_TYPE_LABELS[type]?.[locale] ?? type;
}
