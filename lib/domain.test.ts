import { describe, expect, it } from "vitest";
import { activitySchema, bmi, averagePace, emptyData, formatPace, parseData, profileSchema, rollingAverage, weightSchema } from "./domain";
import { calendarDate, dateDaysBefore } from "./calendar";

describe("fitness calculations", () => {
  it("returns BMI only for a provided positive weight and height", () => {
    expect(bmi(null, 166)).toBeNull();
    expect(bmi(90, 166)).toBeCloseTo(32.66, 1);
    expect(bmi(90, 0)).toBeNull();
  });
  it("calculates pace from valid distance and duration", () => {
    expect(averagePace(30, 5)).toBe(6);
    expect(averagePace(30, 0)).toBeNull();
  });
  it("averages same-day measurements into one daily value", () => {
    const entries = [
      weightSchema.parse({ id: "a", date: "2026-12-05", weightKg: 80 }),
      weightSchema.parse({ id: "b", date: "2026-12-05", weightKg: 82 }),
      weightSchema.parse({ id: "c", date: "2026-12-04", weightKg: 79 }),
    ];
    expect(rollingAverage(entries)).toBeCloseTo(80);
    expect(rollingAverage([])).toBeNull();
  });
  it("rejects invalid activity duration and weight", () => {
    expect(weightSchema.safeParse({ id: "x", date: "today", weightKg: 0 }).success).toBe(false);
    expect(activitySchema.safeParse({ id: "x", date: "today", type: "Walking", durationMin: 0, distanceKm: 1, notes: "", source: "manual" }).success).toBe(false);
  });

  it("preserves logs when repairing invalid settings saved by older versions", () => {
    const entry = weightSchema.parse({ id: "w", date: "2026-12-05", weightKg: 89.4 });
    const recovered = parseData({
      ...emptyData,
      weights: [entry],
      profile: { ...emptyData.profile, name: "Pat", heightCm: 999, timezone: "Bad/Zone" },
    });
    expect(recovered.weights).toEqual([entry]);
    expect(recovered.profile).toMatchObject({ name: "Pat", heightCm: 166, timezone: "Asia/Bangkok" });
    expect(profileSchema.safeParse({ ...emptyData.profile, heightCm: 999 }).success).toBe(false);
    expect(() => parseData({ ...emptyData, weights: [null] })).toThrow();
  });

  it("uses the selected calendar day and crosses month boundaries", () => {
    const timestamp = Date.parse("2026-12-01T18:00:00Z");
    expect(calendarDate(timestamp, "Asia/Bangkok")).toBe("2026-12-02");
    expect(calendarDate(timestamp, "UTC")).toBe("2026-12-01");
    expect(dateDaysBefore("2026-12-02", 6)).toBe("2026-11-26");
  });

  it("carries rounded pace seconds into the next minute", () => {
    expect(formatPace(5.999, 1)).toBe("6:00 /km");
    expect(formatPace(30, 0)).toBe("—");
  });
});
