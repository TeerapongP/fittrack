"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { AppShell, type View } from "@/components/layout/app-shell";
import { EntryDialog, type EntryKind } from "@/components/features/entry-dialog";
import { ActivitiesView, GoalsView, OverviewView, SettingsView, WeightView } from "@/components/features/views";
import { AppearanceSettings } from "@/components/shared/appearance-settings";
import { activitySchema, downloadData, emptyData, goalSchema, weightSchema, type FitTrackData } from "@/lib/domain";
import { calendarDate, dateDaysBefore, subscribeClock } from "@/lib/calendar";
import { syncThemeColor } from "@/lib/appearance";
import { clearLocalData, getLocalSnapshot, subscribeLocal, updateLocalData } from "@/lib/local-store";

type Dialog = EntryKind | null;
const newId = () => crypto.randomUUID();

export default function HomePage() {
  const [view, setView] = useState<View>("Overview");
  const data = useSyncExternalStore(subscribeLocal, getLocalSnapshot, () => emptyData);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dialogError, setDialogError] = useState("");
  const [announcement, setAnnouncement] = useState({ id: 0, text: "" });
  const [confirmReset, setConfirmReset] = useState(false);
  const dialogTrigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    syncThemeColor();
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  const sortedWeights = useMemo(() => [...data.weights].sort((a, b) => a.date.localeCompare(b.date)), [data.weights]);
  const currentDay = useSyncExternalStore(subscribeClock, () => calendarDate(Date.now(), data.profile.timezone), () => null);
  const weekStart = currentDay === null ? null : dateDaysBefore(currentDay, 6);
  const weeklyActivities = weekStart && currentDay ? data.activities.filter(({ date }) => date >= weekStart && date <= currentDay) : [];
  const weeklyKm = weeklyActivities.reduce((total, activity) => total + activity.distanceKm, 0);
  const weeklyMin = weeklyActivities.reduce((total, activity) => total + activity.durationMin, 0);
  const chartData = sortedWeights.map((w) => ({ date: new Date(`${w.date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }), weight: w.weightKg }));
  const latestWeight = sortedWeights.at(-1)?.weightKg ?? null;
  const startWeight = sortedWeights[0]?.weightKg ?? null;

  const changeData = (update: (previous: FitTrackData) => FitTrackData) => {
    try { updateLocalData(update); return true; }
    catch {
      const message = "Could not save. Check that browser storage is available and readable.";
      setDialogError(message);
      toast.error(message);
      return false;
    }
  };
  const announce = (text: string) => {
    setAnnouncement({ id: Date.now(), text });
    toast.success(text);
  };
  const submit = (kind: EntryKind, form: FormData) => {
    const onInvalid = (message?: string) => { setDialogError(message ?? "Check the details and try again."); };
    let saved: boolean;
    if (kind === "weight") {
      const parsed = weightSchema.safeParse({ id: newId(), date: form.get("date"), weightKg: Number(form.get("weightKg")), bodyFatPct: form.get("bodyFatPct") ? Number(form.get("bodyFatPct")) : undefined, notes: form.get("notes") ?? "" });
      if (!parsed.success) { onInvalid(parsed.error.issues[0]?.message); return; }
      saved = changeData((old) => ({ ...old, weights: [...old.weights, parsed.data] }));
    } else if (kind === "activity") {
      const parsed = activitySchema.safeParse({ id: newId(), date: form.get("date"), type: form.get("type"), durationMin: Number(form.get("durationMin")), distanceKm: Number(form.get("distanceKm") || 0), notes: form.get("notes") ?? "", source: "manual" });
      if (!parsed.success) { onInvalid(parsed.error.issues[0]?.message); return; }
      saved = changeData((old) => ({ ...old, activities: [...old.activities, parsed.data] }));
    } else {
      const parsed = goalSchema.safeParse({ id: newId(), title: form.get("title"), target: Number(form.get("target")), unit: form.get("unit"), dueDate: form.get("dueDate") || undefined, done: false });
      if (!parsed.success) { onInvalid(parsed.error.issues[0]?.message); return; }
      saved = changeData((old) => ({ ...old, goals: [...old.goals, parsed.data] }));
    }
    if (!saved) return;
    closeDialog();
    announce(kind === "weight" ? "Weight saved." : kind === "activity" ? "Activity saved." : "Goal added.");
  };
  const removeWeight = (id: string) => { if (changeData((old) => ({ ...old, weights: old.weights.filter((item) => item.id !== id) }))) announce("Weight entry deleted."); };
  const removeActivity = (id: string) => { if (changeData((old) => ({ ...old, activities: old.activities.filter((item) => item.id !== id) }))) announce("Activity deleted."); };
  const toggleGoal = (id: string) => { changeData((old) => ({ ...old, goals: old.goals.map((goal) => goal.id === id ? { ...goal, done: !goal.done } : goal) })); };
  const openDialog = (kind: EntryKind) => { dialogTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setDialogError(""); setDialog(kind); };
  const closeDialog = () => { setDialog(null); setDialogError(""); requestAnimationFrame(() => dialogTrigger.current?.focus()); };

  return <>
    <div role="status" aria-live="polite" className="sr-only" key={announcement.id}>{announcement.text}</div>
    <AppShell view={view} profileName={data.profile.name} activityCount={data.activities.length} goalCount={data.goals.length} onView={setView} onQuickAdd={() => openDialog(view === "Weight" ? "weight" : view === "Goals" ? "goal" : "activity")}>
      <div className="space-y-6">
        {view === "Overview" && <OverviewView data={data} latestWeight={latestWeight} startWeight={startWeight} weeklyKm={weeklyKm} weeklyMin={weeklyMin} weeklyCount={weeklyActivities.length} chartData={chartData} onView={setView} onAdd={openDialog} onToggleGoal={toggleGoal} currentDay={currentDay} />}
        {view === "Weight" && <WeightView data={data} latestWeight={latestWeight} latestDate={sortedWeights.at(-1)?.date} startWeight={startWeight} chartData={chartData} onDelete={removeWeight} onAdd={() => openDialog("weight")} />}
        {view === "Activities" && <ActivitiesView activities={data.activities} onDelete={removeActivity} onAdd={() => openDialog("activity")} />}
        {view === "Goals" && <GoalsView goals={data.goals} onToggle={toggleGoal} onAdd={() => openDialog("goal")} />}
        {view === "Settings" && <SettingsView data={data} onSave={(profile) => { if (changeData((old) => ({ ...old, profile }))) announce("Profile updated."); }} onExport={(format) => downloadData(data, format)} onReset={() => setConfirmReset(true)}><AppearanceSettings /></SettingsView>}
        <footer className="border-t pt-4 text-sm text-muted-foreground">Data stored on this device</footer>
      </div>
    </AppShell>
    {dialog && <EntryDialog kind={dialog} defaultDate={currentDay ?? ""} feedback={dialogError} onClose={closeDialog} onSubmit={(form) => submit(dialog, form)} />}
    <AlertDialog open={confirmReset} onOpenChange={setConfirmReset}>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>Clear this browser’s data?</AlertDialogTitle><AlertDialogDescription>This removes your FITTRACK records saved in this browser. This action cannot be undone.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { try { clearLocalData(); announce("Local data cleared."); } catch { toast.error("Could not clear browser storage."); } }}>Clear data</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
