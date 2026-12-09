import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import type { ActivityLevel, FitnessGoal, Sex } from "@/modules/profile/types/profile.types";

export type OnboardingDraft = {
  firstName: string;
  lastName: string;
  username: string;
  birthdate: string;
  sex: Sex | null;
  locale: "id" | "en";
  heightCm: string;
  weightKg: string;
  goal: FitnessGoal | null;
  activityLevel: ActivityLevel | null;
  consents: {
    health: boolean;
    terms: boolean;
    analytics: boolean;
  };
};

const initialDraft: OnboardingDraft = {
  firstName: "",
  lastName: "",
  username: "",
  birthdate: "",
  sex: null,
  locale: "id",
  heightCm: "",
  weightKg: "",
  goal: null,
  activityLevel: null,
  consents: { health: false, terms: false, analytics: false },
};

type OnboardingContextValue = {
  draft: OnboardingDraft;
  update: (patch: Partial<OnboardingDraft>) => void;
  updateConsent: (key: keyof OnboardingDraft["consents"], value: boolean) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({
  children,
  initialLocale = "id",
}: {
  children: ReactNode;
  initialLocale?: "id" | "en";
}) {
  const [draft, setDraft] = useState<OnboardingDraft>({ ...initialDraft, locale: initialLocale });

  const value = useMemo<OnboardingContextValue>(
    () => ({
      draft,
      update: (patch) => setDraft((current) => ({ ...current, ...patch })),
      updateConsent: (key, next) =>
        setDraft((current) => ({
          ...current,
          consents: { ...current.consents, [key]: next },
        })),
    }),
    [draft],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboardingDraft(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error("useOnboardingDraft must be used inside OnboardingProvider");
  }
  return context;
}
