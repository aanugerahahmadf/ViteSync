import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AppState } from "react-native";

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/**
 * Refetch active queries when the app comes back to the foreground.
 * Call once from the root layout.
 */
export function useAppStateRefetch(client: QueryClient) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      void client.invalidateQueries();
    }
  });
}
