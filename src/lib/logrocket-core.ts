type Traits = Record<string, string | number | boolean>;
type EventProperties = Record<string, string | number | boolean | null | undefined>;
type ExceptionContext = {
  tags?: Record<string, string | number | boolean>;
  extra?: Record<string, string | number | boolean>;
};

/**
 * LogRocket is disabled because its native Android artifact is no longer
 * published to the configured repositories. Sentry remains the active error
 * and performance provider.
 */
export async function initLogRocket(): Promise<null> {
  return null;
}

export async function identifyUser(_userId: string, _traits: Traits = {}): Promise<void> {}

export async function trackEvent(
  _event: string,
  _properties?: EventProperties,
): Promise<void> {}

export async function trackTiming(_name: string, _durationMs: number): Promise<void> {}

export async function logMessage(..._args: unknown[]): Promise<void> {}

export async function logError(
  _error: unknown,
  _context: ExceptionContext = {},
): Promise<void> {}

export async function getSessionURL(_timeoutMs = 10000): Promise<string | null> {
  return null;
}
