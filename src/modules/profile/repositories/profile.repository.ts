import { getSupabase } from "@/lib/supabase";

import type { Profile, ProfileUpdate } from "../types/profile.types";

const PROFILE_COLUMNS =
  "id, username, full_name, avatar_url, birthdate, sex, height_cm, weight_kg, activity_level, goal, locale, units, onboarding_completed, bio, created_at";

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as Profile | null) ?? null;
}

export async function ensureProfile(userId: string, fullName?: string | null): Promise<Profile> {
  const existing = await fetchProfile(userId);
  if (existing) return existing;

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        full_name: fullName ?? null,
      },
      { onConflict: "id" },
    )
    .select(PROFILE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data as Profile;
}

export async function updateProfile(userId: string, patch: ProfileUpdate): Promise<Profile> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("profiles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select(PROFILE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data as Profile;
}

export async function completeOnboarding(
  userId: string,
  patch: ProfileUpdate,
): Promise<Profile> {
  return updateProfile(userId, { ...patch, onboarding_completed: true });
}
