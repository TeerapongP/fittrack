import { z } from "zod";
import { isTimeZone } from "./calendar";

export const weightSchema = z.object({
  id: z.string(), date: z.iso.date(), weightKg: z.number().positive().max(500),
  bodyFatPct: z.number().min(0).max(100).optional(), notes: z.string().max(500).default(""),
});
export const activitySchema = z.object({
  id: z.string(), date: z.iso.date(), type: z.enum(["Walking", "Outdoor run", "Walk-run", "Treadmill", "Cycling", "Swimming", "Strength", "Other"]),
  durationMin: z.number().positive().max(1440), distanceKm: z.number().min(0).max(1000), notes: z.string().max(500).default(""), source: z.literal("manual"),
});
export const goalSchema = z.object({ id: z.string(), title: z.string().trim().min(1).max(80), target: z.number().positive(), unit: z.enum(["kg", "km", "workouts"]), dueDate: z.iso.date().optional(), done: z.boolean().default(false) });
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(80).default("My profile"),
  startingWeightKg: z.number().positive().max(500).default(90),
  targetWeightKg: z.number().positive().max(500).default(85),
  heightCm: z.number().min(30).max(250).default(166),
  timezone: z.string().trim().refine(isTimeZone, "Enter a valid timezone, such as Asia/Bangkok.").default("Asia/Bangkok"),
});

export type WeightLog = z.infer<typeof weightSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type Goal = z.infer<typeof goalSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type FitTrackData = { weights: WeightLog[]; activities: Activity[]; goals: Goal[]; profile: Profile };

export const emptyData: FitTrackData = { weights: [], activities: [], goals: [], profile: profileSchema.parse({}) };
// Older versions saved profiles without validation. Recover each setting independently.
const storedProfileSchema = z.object({
  name: profileSchema.shape.name.catch(emptyData.profile.name),
  startingWeightKg: profileSchema.shape.startingWeightKg.catch(emptyData.profile.startingWeightKg),
  targetWeightKg: profileSchema.shape.targetWeightKg.catch(emptyData.profile.targetWeightKg),
  heightCm: profileSchema.shape.heightCm.catch(emptyData.profile.heightCm),
  timezone: profileSchema.shape.timezone.catch(emptyData.profile.timezone),
}).catch(emptyData.profile);

const storedDataSchema = z.object({
  weights: z.array(weightSchema),
  activities: z.array(activitySchema),
  // Older versions allowed whitespace-only titles. Keep those records readable.
  goals: z.array(goalSchema.extend({ title: z.string().min(1).max(80) })),
  profile: storedProfileSchema,
});

export function parseData(value: unknown): FitTrackData {
  return storedDataSchema.parse(value);
}
export function bmi(weightKg: number | null, heightCm: number): number | null {
  if (weightKg === null || weightKg <= 0 || heightCm <= 0) return null;
  return weightKg / ((heightCm / 100) ** 2);
}
export function averagePace(durationMin: number, distanceKm: number): number | null {
  const pace = durationMin / distanceKm;
  return durationMin > 0 && distanceKm > 0 && Number.isFinite(pace) ? pace : null;
}
export function formatPace(durationMin: number, distanceKm: number) {
  const pace = averagePace(durationMin, distanceKm);
  if (pace === null) return "—";
  const seconds = Math.round(pace * 60);
  if (!Number.isFinite(seconds)) return "—";
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} /km`;
}
export function rollingAverage(weights: WeightLog[], days = 7): number | null {
  if (!weights.length) return null;
  const sorted = [...weights].sort((a, b) => b.date.localeCompare(a.date));
  const end = new Date(`${sorted[0].date}T00:00:00Z`).getTime();
  const inRange = sorted.filter((entry) => end - new Date(`${entry.date}T00:00:00Z`).getTime() < days * 86400000);
  if (!inRange.length) return null;
  const byDay = new Map<string, number[]>();
  inRange.forEach((entry) => byDay.set(entry.date, [...(byDay.get(entry.date) ?? []), entry.weightKg]));
  const daily = [...byDay.values()].map((values) => values.reduce((sum, n) => sum + n, 0) / values.length);
  return daily.reduce((sum, n) => sum + n, 0) / daily.length;
}
export function downloadData(data: FitTrackData, format: "json" | "csv") {
  const content = format === "json" ? JSON.stringify(data, null, 2) : ["date,weight_kg,activity,duration_min,distance_km", ...[
    ...data.weights.map((w) => `${w.date},${w.weightKg},,,`),
    ...data.activities.map((a) => `${a.date},,${a.type},${a.durationMin},${a.distanceKm}`),
  ]].join("\n");
  const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/csv" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href = href; link.download = `fittrack-export.${format}`; link.click(); URL.revokeObjectURL(href);
}
