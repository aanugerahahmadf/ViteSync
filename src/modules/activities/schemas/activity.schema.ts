import { z } from "zod";

export const activityFormSchema = z.object({
  type: z.enum([
    "run",
    "trail_run",
    "walk",
    "hike",
    "ride",
    "mountain_bike",
    "swim",
    "gym",
    "hiit",
    "yoga",
    "rowing",
    "other",
  ]),
  title: z.string().trim().min(1).max(80),
  distanceKm: z.coerce.number().min(0).max(1000),
  durationMin: z.coerce.number().min(0).max(1440),
  elevationM: z.coerce.number().min(0).max(10000).optional(),
  avgHr: z.coerce.number().min(20).max(260).optional(),
  calories: z.coerce.number().min(0).max(10000).optional(),
  effort: z.coerce.number().min(1).max(10).optional(),
  notes: z.string().max(1000).optional(),
  visibility: z.enum(["public", "followers", "private"]).default("public"),
});

export type ActivityFormValues = z.infer<typeof activityFormSchema>;
