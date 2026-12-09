import { describe, expect, it } from "@jest/globals";
import { buildWorkoutPlan, evaluateWorkoutSafety } from "../services/workout-plan.service";
import type { Exercise } from "../types/gym.types";

const exercise: Exercise = {
  id: "squat",
  slug: "squat",
  name_en: "Squat",
  name_id: "Squat",
  muscle_group: "legs",
  equipment: "bodyweight",
  description_en: "Squat",
  description_id: "Squat",
  primary_muscles: ["quadriceps"],
  level: "beginner",
  movement_pattern: "squat",
  location: "any",
  instructions: ["Control the movement"],
  safety_notes: "Stop if pain appears",
};

describe("workout plan safety", () => {
  it("blocks emergency symptoms", () => {
    expect(evaluateWorkoutSafety({ hasChestPain: true }).status).toBe("blocked");
  });

  it("builds warmup, main and cooldown blocks", () => {
    const plan = buildWorkoutPlan([exercise], {
      durationMinutes: 30,
      level: "beginner",
      location: "home",
      goal: "Full body",
    });
    expect(plan.blocks.map((block) => block.kind)).toEqual(["warmup", "main", "cooldown"]);
    expect(plan.duration_minutes).toBe(30);
  });
});
