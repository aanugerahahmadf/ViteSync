import type LogRocket from "@logrocket/react-native";

type LogRocketClient = typeof LogRocket;
type Traits = Record<string, string | number | boolean>;
type EventProperties = Record<string, string | number | boolean | null | undefined>;
type ExceptionContext = {
  tags?: Record<string, string | number | boolean>;
  extra?: Record<string, string | number | boolean>;
};

/**
 * LogRocket project slug. Override with EXPO_PUBLIC_LOGROCKET_APP_ID if you want
 * development builds to report somewhere other than production.
 */
const APP_ID = process.env.EXPO_PUBLIC_LOGROCKET_APP_ID ?? "fjk2gu/vitesync";

let client: LogRocketClient | null = null;
let bootstrapping: Promise<LogRocketClient | null> | null = null;

// Supabase sends the project key and the user's JWT as headers on every request.
// Replays must not contain them, so they are scrubbed before being recorded.
const SENSITIVE_HEADERS = new Set([
  "authorization",
  "apikey",
  "cookie",
  "set-cookie",
  "x-api-key",
  "x-supabase-auth",
]);

function redactHeaders(headers: Record<string, string | null | undefined>) {
  const redacted: Record<string, string | null | undefined> = {};

  for (const [key, value] of Object.entries(headers)) {
    redacted[key] = SENSITIVE_HEADERS.has(key.toLowerCase()) ? "[redacted]" : value;
  }

  return redacted;
}

/**
 * Loads and starts LogRocket. Safe to call more than once; only the first call
 * does any work. In Expo Go (no native module) this resolves to null and the
 * app keeps running without recording.
 */
export function initLogRocket(): Promise<LogRocketClient | null> {
  if (!bootstrapping) {
    bootstrapping = import("@logrocket/react-native")
      .then(({ default: LogRocket }) => {
        if (!LogRocket) {
          throw new Error("LogRocket module did not load");
        }

        LogRocket.init(APP_ID, {
          network: {
            requestSanitizer: (request) => ({
              ...request,
              headers: redactHeaders(request.headers),
            }),
          },
        });
        client = LogRocket;
        return LogRocket;
      })
      .catch((error: unknown) => {
        console.warn("[logrocket] recording disabled:", error);
        return null;
      });
  }

  return bootstrapping;
}

async function withClient(run: (logrocket: LogRocketClient) => void): Promise<void> {
  const logrocket = client ?? (await initLogRocket());

  if (!logrocket) {
    return;
  }

  try {
    run(logrocket);
  } catch (error) {
    console.warn("[logrocket] call failed:", error);
  }
}

/** Attaches the current user to the session so replays can be filtered by person. */
export function identifyUser(userId: string, traits: Traits = {}): Promise<void> {
  return withClient((logrocket) => logrocket.identify(userId, traits));
}

/** Records a custom behavior event, e.g. `trackEvent("todo_created", { count: 3 })`. */
export function trackEvent(event: string, properties?: EventProperties): Promise<void> {
  return withClient((logrocket) => logrocket.track(event, properties));
}

/** Records a performance measurement in milliseconds. */
export function trackTiming(name: string, durationMs: number): Promise<void> {
  return trackEvent("performance", { name, durationMs: Math.round(durationMs) });
}

/** Adds a log line to the current session timeline. */
export function logMessage(...args: unknown[]): Promise<void> {
  return withClient((logrocket) => logrocket.log(...args));
}

/** Reports an error (JS exception, failed request, ...) with optional context. */
export function logError(error: unknown, context: ExceptionContext = {}): Promise<void> {
  return withClient((logrocket) =>
    logrocket.captureException(error instanceof Error ? error : String(error), context)
  );
}

/** Resolves with a shareable replay URL, or null when recording is unavailable. */
export async function getSessionURL(timeoutMs = 10000): Promise<string | null> {
  const logrocket = client ?? (await initLogRocket());

  if (!logrocket) {
    return null;
  }

  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeoutMs);
    logrocket.getSessionURL((url) => {
      clearTimeout(timer);
      resolve(url);
    });
  });
}
