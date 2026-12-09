import { useAuth, useUser } from "@clerk/expo";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";

import { isSupabaseConfigured, setSupabaseAccessTokenGetter } from "@/lib/supabase";

import { isClerkConfigured } from "./clerk";

export type SessionStatus = "loading" | "unconfigured" | "signedOut" | "signedIn";

/**
 * Minimal, app-owned view of the Clerk user. We intentionally do not leak the
 * full Clerk resource through the app so screens depend on a stable shape.
 */
export type SessionUser = {
  id: string;
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  imageUrl: string | null;
};

type GetToken = (options?: { template?: string; skipCache?: boolean }) => Promise<string | null>;

type SessionContextValue = {
  status: SessionStatus;
  user: SessionUser | null;
  userId: string | null;
  isAnonymous: boolean;
  getToken: GetToken;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function toSessionUser(user: ReturnType<typeof useUser>["user"]): SessionUser | null {
  if (!user) return null;
  return {
    id: user.id,
    fullName: user.fullName ?? null,
    firstName: user.firstName ?? null,
    lastName: user.lastName ?? null,
    email: user.primaryEmailAddress?.emailAddress ?? null,
    imageUrl: user.imageUrl ?? null,
  };
}

function ClerkSessionProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, getToken, signOut } = useAuth();
  const { user } = useUser();

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    // Hand the current Clerk token to Supabase for every request. The value is
    // read lazily, so Supabase always sends a fresh token.
    setSupabaseAccessTokenGetter(() => getToken());
    return () => setSupabaseAccessTokenGetter(null);
  }, [getToken]);

  const status: SessionStatus = !isLoaded
    ? "loading"
    : isSignedIn
      ? "signedIn"
      : "signedOut";

  const sessionUser = useMemo(() => toSessionUser(user), [user]);

  const value = useMemo<SessionContextValue>(
    () => ({
      status,
      user: sessionUser,
      userId: sessionUser?.id ?? null,
      isAnonymous: false,
      getToken,
      signOut: async () => {
        await signOut({ redirectUrl: "/auth" });
      },
      refresh: async () => {
        await getToken({ skipCache: true });
      },
    }),
    [status, sessionUser, getToken, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

function UnconfiguredSessionProvider({ children }: { children: ReactNode }) {
  const value = useMemo<SessionContextValue>(
    () => ({
      status: "unconfigured",
      user: null,
      userId: null,
      isAnonymous: false,
      getToken: async () => null,
      signOut: async () => undefined,
      refresh: async () => undefined,
    }),
    [],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  if (!isClerkConfigured) {
    return <UnconfiguredSessionProvider>{children}</UnconfiguredSessionProvider>;
  }
  return <ClerkSessionProvider>{children}</ClerkSessionProvider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used inside SessionProvider");
  }
  return context;
}

export function useUserId(): string | null {
  return useSession().userId;
}
