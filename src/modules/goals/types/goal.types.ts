export type GoalKind = "weekly_distance" | "daily_steps" | "weekly_sessions";
export type GoalPeriod = "daily" | "weekly" | "monthly";

export type Goal = {
  id: string;
  user_id: string;
  kind: GoalKind;
  target: number;
  period: GoalPeriod;
  created_at: string;
};

export type GoalInput = {
  kind: GoalKind;
  target: number;
  period?: GoalPeriod;
};

export const GOAL_KINDS: GoalKind[] = ["weekly_distance", "daily_steps", "weekly_sessions"];

export const GOAL_LABEL_KEYS: Record<GoalKind, string> = {
  weekly_distance: "goals:weeklyDistance",
  daily_steps: "goals:dailySteps",
  weekly_sessions: "goals:weeklySessions",
};

/** Unit shown next to a goal target. Distance is stored in meters. */
export const GOAL_UNITS: Record<GoalKind, string> = {
  weekly_distance: "km",
  daily_steps: "steps",
  weekly_sessions: "sessions",
};
