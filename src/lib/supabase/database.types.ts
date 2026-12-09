/**
 * Hand-maintained subset of the generated Supabase types.
 * Regenerate with:
 *   npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
 *
 * `profiles.id` and every `user_id` column are TEXT and hold the Clerk `sub`
 * claim, not a Supabase auth uuid, because Clerk is the only identity provider.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string | null;
          full_name: string | null;
          avatar_url: string | null;
          birthdate: string | null;
          sex: string | null;
          height_cm: number | null;
          weight_kg: number | null;
          activity_level: string | null;
          goal: string | null;
          locale: string | null;
          units: string;
          onboarding_completed: boolean;
          bio: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          username?: string | null;
          full_name?: string | null;
          avatar_url?: string | null;
          birthdate?: string | null;
          sex?: string | null;
          height_cm?: number | null;
          weight_kg?: number | null;
          activity_level?: string | null;
          goal?: string | null;
          locale?: string | null;
          units?: string;
          onboarding_completed?: boolean;
          bio?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      activities: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          notes: string | null;
          started_at: string;
          duration_s: number;
          distance_m: number;
          elevation_gain_m: number;
          avg_hr: number | null;
          calories: number | null;
          perceived_effort: number | null;
          visibility: string;
          route: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          type: string;
          title: string;
          notes?: string | null;
          started_at: string;
          duration_s: number;
          distance_m: number;
          elevation_gain_m?: number;
          avg_hr?: number | null;
          calories?: number | null;
          perceived_effort?: number | null;
          visibility?: string;
          route?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["activities"]["Insert"]>;
        Relationships: [];
      };
      health_metrics: {
        Row: {
          id: string;
          user_id: string;
          metric: string;
          value: number;
          unit: string;
          recorded_on: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          metric: string;
          value: number;
          unit: string;
          recorded_on?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["health_metrics"]["Insert"]>;
        Relationships: [];
      };
      health_readings: {
        Row: {
          id: string;
          user_id: string;
          metric: string;
          value: number;
          unit: string;
          measured_at: string;
          source: string;
          context: string;
          quality: number | null;
          device_name: string | null;
          notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          metric: string;
          value: number;
          unit: string;
          measured_at?: string;
          source?: string;
          context?: string;
          quality?: number | null;
          device_name?: string | null;
          notes?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["health_readings"]["Insert"]>;
        Relationships: [];
      };
      health_symptom_events: {
        Row: {
          id: string;
          user_id: string;
          symptom_code: string;
          severity: number;
          started_at: string;
          resolved_at: string | null;
          notes: string;
          triage_level: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          symptom_code: string;
          severity: number;
          started_at?: string;
          resolved_at?: string | null;
          notes?: string;
          triage_level: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["health_symptom_events"]["Insert"]>;
        Relationships: [];
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          target: number;
          period: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          kind: string;
          target: number;
          period: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["goals"]["Insert"]>;
        Relationships: [];
      };
      posts: {
        Row: {
          id: string;
          user_id: string;
          activity_id: string | null;
          body: string;
          visibility: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          activity_id?: string | null;
          body: string;
          visibility?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["posts"]["Insert"]>;
        Relationships: [];
      };
      post_comments: {
        Row: {
          id: string;
          post_id: string;
          user_id: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          post_id: string;
          user_id?: string;
          body: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["post_comments"]["Insert"]>;
        Relationships: [];
      };
      post_kudos: {
        Row: { post_id: string; user_id: string; created_at: string };
        Insert: { post_id: string; user_id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["post_kudos"]["Insert"]>;
        Relationships: [];
      };
      follows: {
        Row: { follower_id: string; following_id: string; created_at: string };
        Insert: { follower_id: string; following_id: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["follows"]["Insert"]>;
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          slug: string;
          name_en: string;
          name_id: string;
          muscle_group: string;
          equipment: string;
          description_en: string;
          description_id: string;
          primary_muscles: string[];
          level: string;
          movement_pattern: string;
          location: string;
          instructions: Json;
          safety_notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name_en: string;
          name_id: string;
          muscle_group: string;
          equipment: string;
          description_en?: string;
          description_id?: string;
          primary_muscles?: string[];
          level?: string;
          movement_pattern?: string;
          location?: string;
          instructions?: Json;
          safety_notes?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["exercises"]["Insert"]>;
        Relationships: [];
      };
      workout_sessions: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          started_at: string;
          ended_at: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          started_at: string;
          ended_at?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workout_sessions"]["Insert"]>;
        Relationships: [];
      };
      workout_sets: {
        Row: {
          id: string;
          session_id: string;
          exercise_id: string | null;
          set_index: number;
          reps: number | null;
          weight_kg: number | null;
          rpe: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          exercise_id?: string | null;
          set_index: number;
          reps?: number | null;
          weight_kg?: number | null;
          rpe?: number | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workout_sets"]["Insert"]>;
        Relationships: [];
      };
      workout_templates: {
        Row: {
          id: string;
          owner_user_id: string | null;
          name: string;
          description: string;
          goal: string;
          level: string;
          duration_minutes: number;
          equipment: string[];
          location: string;
          is_public: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id?: string | null;
          name: string;
          description?: string;
          goal?: string;
          level?: string;
          duration_minutes?: number;
          equipment?: string[];
          location?: string;
          is_public?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workout_templates"]["Insert"]>;
        Relationships: [];
      };
      workout_template_exercises: {
        Row: {
          id: string;
          template_id: string;
          exercise_id: string;
          position: number;
          sets: number;
          reps: number | null;
          work_seconds: number | null;
          rest_seconds: number;
          notes: string;
        };
        Insert: {
          id?: string;
          template_id: string;
          exercise_id: string;
          position: number;
          sets?: number;
          reps?: number | null;
          work_seconds?: number | null;
          rest_seconds?: number;
          notes?: string;
        };
        Update: Partial<Database["public"]["Tables"]["workout_template_exercises"]["Insert"]>;
        Relationships: [];
      };
      workout_favorites: {
        Row: { user_id: string; template_id: string; created_at: string };
        Insert: { user_id?: string; template_id: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["workout_favorites"]["Insert"]>;
        Relationships: [];
      };
      devices: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          kind: string;
          last_synced_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          name: string;
          kind: string;
          last_synced_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["devices"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          title_key: string;
          body_key: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          kind: string;
          title_key: string;
          body_key: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
      todos: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["todos"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_user_id: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
