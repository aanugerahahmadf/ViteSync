export type Sex = "male" | "female" | "other";
export type UnitSystem = "metric" | "imperial";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "extreme";
export type FitnessGoal = "lose" | "maintain" | "gain" | "endurance";

export type Profile = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  birthdate: string | null;
  sex: Sex | null;
  height_cm: number | null;
  weight_kg: number | null;
  activity_level: ActivityLevel | null;
  goal: FitnessGoal | null;
  locale: "id" | "en" | null;
  units: UnitSystem;
  onboarding_completed: boolean;
  bio: string | null;
  created_at: string;
};

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | "username"
    | "full_name"
    | "birthdate"
    | "sex"
    | "height_cm"
    | "weight_kg"
    | "activity_level"
    | "goal"
    | "locale"
    | "units"
    | "bio"
    | "onboarding_completed"
  >
>;
