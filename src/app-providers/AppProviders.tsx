import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { ReactNode } from "react";

import { ClerkProviderRoot } from "@/lib/auth/clerk";
import { SessionProvider } from "@/lib/auth/SessionProvider";
import { I18nProvider } from "@/lib/i18n";
import { QueryProvider } from "@/lib/query/QueryProvider";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";

/**
 * Single provider composition for the whole app.
 * Order matters: theme first (no data), then i18n, query, session.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <I18nProvider>
            <QueryProvider>
              <ClerkProviderRoot>
                <SessionProvider>{children}</SessionProvider>
              </ClerkProviderRoot>
            </QueryProvider>
          </I18nProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
