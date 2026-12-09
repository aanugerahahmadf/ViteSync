import { z } from "zod";

export const profileBasicsSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().max(60).optional().default(""),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_.]+$/),
  birthdate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
    }),
  sex: z.enum(["male", "female", "other"]),
});

export const bodyGoalSchema = z.object({
  heightCm: z.coerce.number().min(80).max(250),
  weightKg: z.coerce.number().min(25).max(350),
  goal: z.enum(["lose", "maintain", "gain", "endurance"]),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "extreme"]),
});

export const requiredConsentsSchema = z.object({
  health: z.literal(true),
  terms: z.literal(true),
  analytics: z.boolean(),
});

export type ProfileBasicsInput = z.infer<typeof profileBasicsSchema>;
export type BodyGoalInput = z.infer<typeof bodyGoalSchema>;
