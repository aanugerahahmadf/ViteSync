import { Pedometer } from "expo-sensors";
import { Platform } from "react-native";
import { useEffect, useState } from "react";

export type PedometerState = {
  available: boolean | null;
  permission: "unknown" | "granted" | "denied";
  steps: number | null;
  error: Error | null;
};

export function useDevicePedometer(): PedometerState {
  const [state, setState] = useState<PedometerState>({
    available: null,
    permission: "unknown",
    steps: null,
    error: null,
  });

  useEffect(() => {
    let active = true;
    let subscription: { remove: () => void } | undefined;

    async function connect() {
      try {
        const available = await Pedometer.isAvailableAsync();
        if (!active) return;
        setState((current) => ({ ...current, available }));
        if (!available) return;

        const permission = await Pedometer.requestPermissionsAsync();
        if (!active) return;
        setState((current) => ({ ...current, permission: permission.granted ? "granted" : "denied" }));
        if (!permission.granted) return;

        const end = new Date();
        const start = new Date(end);
        start.setHours(0, 0, 0, 0);
        if (Platform.OS === "ios") {
          const result = await Pedometer.getStepCountAsync(start, end);
          if (active && result) setState((current) => ({ ...current, steps: result.steps }));
        }
        subscription = Pedometer.watchStepCount((result) => {
          if (active) setState((current) => ({ ...current, steps: result.steps }));
        });
      } catch (error) {
        if (active) setState((current) => ({ ...current, error: error instanceof Error ? error : new Error("pedometer_error") }));
      }
    }

    void connect();
    return () => {
      active = false;
      subscription?.remove();
    };
  }, []);

  return state;
}
