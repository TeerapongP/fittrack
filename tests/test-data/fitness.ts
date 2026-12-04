import type { Activity, WeightLog } from "../../lib/domain";

export const weights: WeightLog[] = [
  { id: "older", date: "2026-11-27", weightKg: 100, notes: "" },
  { id: "start", date: "2026-12-04", weightKg: 90, notes: "Synthetic morning entry" },
  { id: "same-day", date: "2026-12-04", weightKg: 88, notes: "" },
  { id: "latest", date: "2026-12-05", weightKg: 87, notes: "" },
];

export const activityLogs: Activity[] = [
  { id: "prior-week", date: "2026-11-28", type: "Walking", durationMin: 60, distanceKm: 5, notes: "", source: "manual" },
  { id: "walking", date: "2026-11-29", type: "Walking", durationMin: 12, distanceKm: 1, notes: "", source: "manual" },
  { id: "running", date: "2026-12-05", type: "Outdoor run", durationMin: 10, distanceKm: 1.5, notes: "", source: "manual" },
  { id: "future", date: "2026-12-06", type: "Walking", durationMin: 45, distanceKm: 4, notes: "", source: "manual" },
];
