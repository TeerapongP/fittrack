# Product specification

FITTRACK is a personal, mobile-first fitness tracker for weight change, walking and running activity, and user-defined goals. The interface defaults to a white and sky blue theme with optional dark mode. The profile defaults to Asia/Bangkok and uses metric units.

## Phase 1 scope

- Dashboard summaries derive only from entries the user records.
- Weight log: date, kg, optional body-fat percentage and notes; multiple records per day are allowed; same-day values are averaged for the rolling average.
- Activity log: supported type, date, duration, distance and notes. Pace is derived only when distance is positive.
- Goals: user-created targets and manual completion state.
- Profile: display name, height, starting and target weights, timezone.
- Local export: JSON and combined CSV of weight and activity records.
- Responsive desktop sidebar and mobile bottom navigation.

## Current scope limits

This is currently a local-only application preview. Authentication, Supabase persistence, profile onboarding, goal progress calculations, activity import, nutrition, sleep, body measurements, and photo gallery are not wired into the UI yet. See `IMPLEMENTATION_STATUS.md`.
