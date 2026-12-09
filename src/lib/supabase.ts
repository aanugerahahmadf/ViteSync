/**
 * Backwards-compatible entry point.
 * The canonical Supabase client lives in `src/lib/supabase/client.ts` (PRD 2.0C).
 */
export {
  getSupabase,
  isConfiguredError,
  isSupabaseConfigured,
  setSupabaseAccessTokenGetter,
  SupabaseNotConfiguredError,
} from "./supabase/client";
