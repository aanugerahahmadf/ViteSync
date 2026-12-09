import type * as LogRocket from "./logrocket-core";

// The React Native LogRocket SDK is native-only, so web builds record nothing.
// Keeping this stub means the native SDK never enters the web bundle and every
// helper stays safe to call from shared components.
export const initLogRocket: typeof LogRocket.initLogRocket = async () => null;

export const identifyUser: typeof LogRocket.identifyUser = async () => undefined;

export const trackEvent: typeof LogRocket.trackEvent = async () => undefined;

export const trackTiming: typeof LogRocket.trackTiming = async () => undefined;

export const logMessage: typeof LogRocket.logMessage = async () => undefined;

export const logError: typeof LogRocket.logError = async () => undefined;

export const getSessionURL: typeof LogRocket.getSessionURL = async () => null;
