import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";

import { acceptPoint, haversineMeters, routeElevationGain } from "../services/geo.service";
import type { RoutePoint } from "../types/activity.types";

export type RecordingStatus = "idle" | "recording" | "paused" | "finished";
export type GpsSignal = "searching" | "good" | "weak";

export type RecordingPayload = {
  points: RoutePoint[];
  duration_s: number;
  distance_m: number;
  elevation_gain_m: number;
  started_at: string;
};

/**
 * Foreground GPS recorder. It keeps the route in a ref (no re-render per fix),
 * publishes distance/elapsed at 1 Hz, and filters noisy or jumped points.
 */
export function useRecording() {
  const [status, setStatus] = useState<RecordingStatus>("idle");
  const [permission, setPermission] = useState<"unknown" | "granted" | "denied">("unknown");
  const [signal, setSignal] = useState<GpsSignal>("searching");
  const [elapsed, setElapsed] = useState(0);
  const [distance, setDistance] = useState(0);
  const [pointCount, setPointCount] = useState(0);

  const pointsRef = useRef<RoutePoint[]>([]);
  const startedAtRef = useRef<Date | null>(null);
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopWatching = useCallback(() => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => stopWatching, [stopWatching]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const current = await Location.getForegroundPermissionsAsync();
      const result =
        current.status === "granted"
          ? current
          : await Location.requestForegroundPermissionsAsync();
      const granted = result.status === "granted";
      setPermission(granted ? "granted" : "denied");
      return granted;
    } catch {
      setPermission("denied");
      return false;
    }
  }, []);

  const beginWatching = useCallback(async () => {
    try {
      subscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 2,
        },
        (update) => {
          const accuracy = update.coords.accuracy ?? null;
          setSignal(accuracy == null || accuracy <= 15 ? "good" : accuracy <= 35 ? "weak" : "weak");
          const next: RoutePoint = {
            latitude: update.coords.latitude,
            longitude: update.coords.longitude,
            t: Math.round((Date.now() - (startedAtRef.current?.getTime() ?? Date.now())) / 1000),
            altitude_m: update.coords.altitude,
            accuracy_m: update.coords.accuracy,
            speed_mps: update.coords.speed,
          };
          const previous = pointsRef.current[pointsRef.current.length - 1] ?? null;
          if (!acceptPoint(previous, next, accuracy)) return;
          if (previous) {
            setDistance((value) => value + haversineMeters(previous, next));
          }
          pointsRef.current = [...pointsRef.current, next];
          setPointCount(pointsRef.current.length);
        },
      );
    } catch {
      setSignal("weak");
    }
  }, []);

  const start = useCallback(async (): Promise<boolean> => {
    const granted = await requestPermission();
    if (!granted) return false;
    pointsRef.current = [];
    setDistance(0);
    setPointCount(0);
    setElapsed(0);
    setStatus("recording");
    startedAtRef.current = new Date();
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setElapsed((value) => value + 1), 1000);
    await beginWatching();
    return true;
  }, [beginWatching, requestPermission]);

  const pause = useCallback(() => {
    if (status !== "recording") return;
    setStatus("paused");
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [status]);

  const resume = useCallback(() => {
    if (status !== "paused") return;
    setStatus("recording");
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setElapsed((value) => value + 1), 1000);
  }, [status]);

  const finish = useCallback((): RecordingPayload => {
    stopWatching();
    setStatus("finished");
    return {
      points: pointsRef.current,
      duration_s: elapsed,
      distance_m: Math.round(distance * 10) / 10,
      elevation_gain_m: routeElevationGain(pointsRef.current),
      started_at: (startedAtRef.current ?? new Date()).toISOString(),
    };
  }, [distance, elapsed, stopWatching]);

  const discard = useCallback(() => {
    stopWatching();
    pointsRef.current = [];
    startedAtRef.current = null;
    setDistance(0);
    setElapsed(0);
    setPointCount(0);
    setSignal("searching");
    setStatus("idle");
  }, [stopWatching]);

  return {
    status,
    permission,
    signal,
    elapsed,
    distance,
    pointCount,
    start,
    pause,
    resume,
    finish,
    discard,
    requestPermission,
  };
}
