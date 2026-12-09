export type TriageLevel = "self_care" | "contact_clinician" | "urgent" | "emergency";

export type SymptomCode =
  | "chest_pain"
  | "severe_breathing_difficulty"
  | "fainting"
  | "stroke_signs"
  | "severe_allergic_reaction"
  | "confusion"
  | "suicidal_thoughts"
  | "fever"
  | "headache"
  | "dizziness"
  | "nausea"
  | "vomiting"
  | "cough"
  | "sore_throat"
  | "fatigue"
  | "abdominal_pain"
  | "back_pain"
  | "palpitations"
  | "swelling"
  | "diarrhea";

export type SymptomEvent = {
  id: string;
  user_id: string;
  symptom_code: SymptomCode;
  severity: number;
  started_at: string;
  resolved_at: string | null;
  notes: string;
  triage_level: TriageLevel;
  created_at: string;
};

export const EMERGENCY_SYMPTOMS: SymptomCode[] = [
  "chest_pain",
  "severe_breathing_difficulty",
  "fainting",
  "stroke_signs",
  "severe_allergic_reaction",
  "confusion",
  "suicidal_thoughts",
];

export const SYMPTOMS: SymptomCode[] = [
  ...EMERGENCY_SYMPTOMS,
  "fever",
  "headache",
  "dizziness",
  "nausea",
  "vomiting",
  "cough",
  "sore_throat",
  "fatigue",
  "abdominal_pain",
  "back_pain",
  "palpitations",
  "swelling",
  "diarrhea",
];

export function triageSymptom(symptom: SymptomCode, severity: number): TriageLevel {
  if (EMERGENCY_SYMPTOMS.includes(symptom)) return "emergency";
  if (severity >= 8) return "urgent";
  if (severity >= 5) return "contact_clinician";
  return "self_care";
}
