import { ClerkProvider } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import type { ReactNode } from "react";

/**
 * Clerk publishable key. Public by design (it ships in the app); never place a
 * Clerk secret key in an EXPO_PUBLIC_* variable.
 */
export const clerkPublishableKey =
  process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ?? "";

export const isClerkConfigured = clerkPublishableKey.length > 0;

/**
 * Wraps the app in ClerkProvider only when a key exists. Without a key the app
 * still renders a localized "backend not configured" screen instead of
 * crashing during development.
 */
export function ClerkProviderRoot({ children }: { children: ReactNode }) {
  if (!isClerkConfigured) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider publishableKey={clerkPublishableKey} tokenCache={tokenCache}>
      {children}
    </ClerkProvider>
  );
}
