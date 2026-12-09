import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
  process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export class SupabaseNotConfiguredError extends Error {
  code = "supabase_not_configured" as const;

  constructor() {
    super(
      "Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and " +
        "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local, then restart the dev server.",
    );
    this.name = "SupabaseNotConfiguredError";
  }
}

type TokenGetter = () => Promise<string | null>;

let accessTokenGetter: TokenGetter | null = null;

/**
 * Clerk is the single identity provider. SessionProvider registers a getter
 * that returns the current Clerk session token; Supabase sends it as a Bearer
 * token so RLS policies can read the `sub` claim.
 */
export function setSupabaseAccessTokenGetter(getter: TokenGetter | null): void {
  accessTokenGetter = getter;
}

let client: SupabaseClient<Database> | null = null;

export function getSupabase(): SupabaseClient<Database> {
  if (!supabaseUrl || !supabaseKey) {
    throw new SupabaseNotConfiguredError();
  }

  if (!client) {
    client = createClient<Database>(supabaseUrl, supabaseKey, {
      // Supabase Auth is not used: Clerk owns identity. Disable the Supabase
      // session machine so it never creates a second, competing session.
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      accessToken: async () => {
        if (!accessTokenGetter) return null;
        try {
          return await accessTokenGetter();
        } catch {
          return null;
        }
      },
    });
  }

  return client;
}

export function isConfiguredError(error: unknown): boolean {
  return (
    error instanceof SupabaseNotConfiguredError ||
    (typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "supabase_not_configured")
  );
}
