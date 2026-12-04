"use client";

import { useState, type ReactNode } from "react";
import { Activity as ActivityIcon, ArrowUpRight, CalendarDays, Download, Dumbbell, Footprints, Plus, TrendingDown, Weight, X } from "lucide-react";
import { MetricCard } from "@/components/shared/metric-card";
import { WeightChart } from "@/components/features/weight-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError, FieldLabel } from "@/components/ui/field";
import { bmi, formatPace, profileSchema, rollingAverage, type Activity, type FitTrackData, type Goal } from "@/lib/domain";
import type { EntryKind } from "@/components/features/entry-dialog";
import type { View } from "@/components/layout/app-shell";

const fmt = (n: number, digits = 1) => new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
function Panel({ title, description, children, action }: { title: string; description?: string; children: ReactNode; action?: ReactNode }) {
  return <Card role="region" aria-label={title} className="shadow-sm"><CardHeader className="flex flex-row items-start justify-between gap-3"><div className="space-y-1"><CardTitle role="heading" aria-level={2}>{title}</CardTitle>{description && <CardDescription>{description}</CardDescription>}</div>{action}</CardHeader><CardContent>{children}</CardContent></Card>;
}
function AddButton({ children, onClick, variant = "outline" }: { children: ReactNode; onClick: () => void; variant?: "outline" | "default" }) {
  return <Button type="button" variant={variant} onClick={onClick}><Plus aria-hidden="true" />{children}</Button>;
}
function Empty({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <EmptyState icon={ActivityIcon} title={title} description={description} action={action} />;
}
function GoalProgress({ goals }: { goals: Goal[] }) {
  const completed = goals.filter((goal) => goal.done).length;
  if (!goals.length) return null;
  return <div className="mb-5 space-y-2"><div className="flex justify-between text-sm"><span className="sr-only">Goals completed</span><span className="font-medium tabular-nums">{completed} of {goals.length} goals completed</span></div><Progress aria-label="Goals completed" max={goals.length} value={completed} /></div>;
}
function GoalList({ goals, onToggle }: { goals: Goal[]; onToggle: (id: string) => void }) {
  return <div className="divide-y">{goals.map((goal) => <div key={goal.id} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
    <Checkbox checked={goal.done} onCheckedChange={() => onToggle(goal.id)} aria-label={goal.done ? "Mark goal incomplete" : "Complete goal"} />
    <div className="min-w-0 flex-1"><p className={`font-medium ${goal.done ? "text-muted-foreground line-through" : ""}`}>{goal.title}</p><p className="text-sm text-muted-foreground">Target {fmt(goal.target)} {goal.unit}{goal.dueDate ? ` · ${goal.dueDate}` : ""}</p></div>
    <Badge variant={goal.done ? "secondary" : "outline"}>{goal.done ? "Completed" : "In progress"}</Badge>
  </div>)}</div>;
}
function ActivityRows({ activities, onDelete }: { activities: Activity[]; onDelete?: (id: string) => void }) {
  return <div className="divide-y">{activities.map((item) => <div key={item.id} className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground"><Footprints aria-hidden="true" className="size-5" /></span>
    <div className="min-w-0 flex-1"><p className="font-medium">{item.type}</p><p className="text-sm text-muted-foreground">{new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} · {item.durationMin} min</p></div>
    <div className="text-right"><p className="font-semibold tabular-nums">{fmt(item.distanceKm)} km</p><p className="text-sm text-muted-foreground">{formatPace(item.durationMin, item.distanceKm)}</p></div>
    {onDelete && <Button type="button" variant="ghost" size="icon-sm" aria-label={`Delete ${item.type}`} onClick={() => onDelete(item.id)}><X aria-hidden="true" /></Button>}
  </div>)}</div>;
}

export function OverviewView({ data, latestWeight, startWeight, weeklyKm, weeklyMin, weeklyCount, chartData, onView, onAdd, onToggleGoal, currentDay }: { data: FitTrackData; latestWeight: number | null; startWeight: number | null; weeklyKm: number; weeklyMin: number; weeklyCount: number; chartData: { date: string; weight: number }[]; onView: (view: View) => void; onAdd: (kind: EntryKind) => void; onToggleGoal: (id: string) => void; currentDay: string | null }) {
  if (currentDay === null) return <div className="space-y-6" role="status" aria-label="Loading dashboard"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div><Skeleton className="h-80 rounded-2xl" /></div>;
  const weightChange = latestWeight !== null && startWeight !== null ? latestWeight - startWeight : null;
  return <div className="space-y-6">
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard title="Current weight" value={latestWeight === null ? "—" : `${fmt(latestWeight)} kg`} description={latestWeight === null ? "No measurements yet" : "Most recent measurement"} icon={Weight} featured onClick={() => onView("Weight")} />
      <MetricCard title="Change from first log" value={weightChange === null ? "—" : `${weightChange > 0 ? "+" : ""}${fmt(weightChange)} kg`} description={weightChange === null ? "Build your trend over time" : "Since your first entry"} icon={TrendingDown} onClick={() => onView("Weight")} />
      <MetricCard title="Distance · 7 days" value={`${fmt(weeklyKm)} km`} description={`${weeklyCount} activities logged`} icon={Footprints} onClick={() => onView("Activities")} />
      <MetricCard title="Workout time · 7 days" value={`${Math.floor(weeklyMin / 60)}h ${weeklyMin % 60}m`} description="Across recorded activities" icon={CalendarDays} onClick={() => onView("Activities")} />
    </section>
    <section className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
      <Panel title="Weight trend" description="Your logged measurements over time" action={<Button type="button" variant="ghost" size="sm" onClick={() => onView("Weight")}>View history <ArrowUpRight /></Button>}>
        {chartData.length > 1 ? <WeightChart data={chartData} /> : <Empty title={chartData.length ? "Add one more measurement" : "Your trend starts here"} description={chartData.length ? "Two or more entries will show your weight trend." : "Log a weight to see your progress take shape."} action={<AddButton onClick={() => onAdd("weight")}>Log weight</AddButton>} />}
      </Panel>
      <Panel title="Workout summary" description="Last 7 days">
        <div className="space-y-4"><p className="text-4xl font-bold tabular-nums">{fmt(weeklyKm)} <span className="text-lg font-medium text-muted-foreground">km</span></p><p className="text-sm text-muted-foreground">of activity distance logged</p><Progress aria-label="Distance toward the 3 km starter goal" max={3} value={Math.min(3, weeklyKm)} /><div className="flex justify-between text-xs text-muted-foreground"><span>0 km</span><span>3 km starter goal</span></div><div className="grid grid-cols-2 gap-3 border-t pt-4"><div><p className="text-sm text-muted-foreground">Workouts</p><p className="font-semibold tabular-nums">{weeklyCount}</p></div><div><p className="text-sm text-muted-foreground">Active time</p><p className="font-semibold tabular-nums">{weeklyMin} min</p></div></div><AddButton onClick={() => onAdd("activity")}>Log activity</AddButton></div>
      </Panel>
    </section>
    <section className="grid gap-6 lg:grid-cols-2">
      <Panel title="Goals" action={<Button type="button" variant="ghost" size="sm" onClick={() => onView("Goals")}>All goals <ArrowUpRight /></Button>}>
        <GoalProgress goals={data.goals} />{data.goals.length ? <GoalList goals={data.goals.slice(0, 3)} onToggle={onToggleGoal} /> : <Empty title="Set a goal that feels right for you" description="Small milestones can keep your progress focused." action={<AddButton onClick={() => onAdd("goal")}>Create goal</AddButton>} />}
      </Panel>
      <Panel title="Your snapshot" description="Based on information you provide">
        <div className="space-y-4"><Snapshot label="First weight log" value={startWeight === null ? "Not recorded" : `${fmt(startWeight)} kg`} /><Snapshot label="7-day average" value={rollingAverage(data.weights) === null ? "—" : `${fmt(rollingAverage(data.weights)!)} kg`} /><Snapshot label="BMI" value={bmi(latestWeight, data.profile.heightCm) === null ? "—" : fmt(bmi(latestWeight, data.profile.heightCm)!, 1)} /><p className="text-sm text-muted-foreground">{latestWeight === null ? "Add a weight measurement to see your personal snapshot." : "BMI is a general screening measure, not a medical assessment."}</p></div>
      </Panel>
    </section>
    <Panel title="Recent activity" description="Latest sessions you’ve recorded" action={<Button type="button" variant="ghost" size="sm" onClick={() => onView("Activities")}>See all <ArrowUpRight /></Button>}>
      {data.activities.length ? <ActivityRows activities={[...data.activities].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)} /> : <Empty title="Your first walk belongs here" description="Record a session to start your activity history." action={<AddButton onClick={() => onAdd("activity")}>Log activity</AddButton>} />}
    </Panel>
  </div>;
}
function Snapshot({ label, value }: { label: string; value: string }) { return <div className="flex items-center justify-between gap-3 border-b pb-3 last:border-0"><span className="text-sm text-muted-foreground">{label}</span><strong className="text-right tabular-nums">{value}</strong></div>; }

export function WeightView({ data, latestWeight, latestDate, startWeight, chartData, onDelete, onAdd }: { data: FitTrackData; latestWeight: number | null; latestDate?: string; startWeight: number | null; chartData: { date: string; weight: number }[]; onDelete: (id: string) => void; onAdd: () => void }) {
  const average = rollingAverage(data.weights);
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-3"><MetricCard title="Latest measurement" value={latestWeight === null ? "—" : `${fmt(latestWeight)} kg`} description={latestDate ?? "No measurement yet"} icon={Weight} /><MetricCard title="Change from first log" value={latestWeight === null || startWeight === null ? "—" : `${fmt(latestWeight - startWeight)} kg`} description={startWeight === null ? "Start by logging a weight" : `First log ${fmt(startWeight)} kg`} icon={TrendingDown} /><MetricCard title="7-day average" value={average === null ? "—" : `${fmt(average)} kg`} description="Average of daily summaries" icon={ActivityIcon} /></div>
    <Panel title="Weight history" description="Daily summary uses the average if you log more than once in a day." action={<AddButton onClick={onAdd}>Add entry</AddButton>}>{chartData.length > 1 ? <WeightChart data={chartData} large /> : <Empty title={data.weights.length ? "Add another measurement" : "No measurements yet"} description="Your actual measurements will appear here." action={<AddButton onClick={onAdd}>Log weight</AddButton>} />}</Panel>
    <Panel title="Measurement history" description={`${data.weights.length} entries`}>
      {data.weights.length ? <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Weight</TableHead><TableHead>Body fat</TableHead><TableHead>Notes</TableHead><TableHead className="w-20" /></TableRow></TableHeader><TableBody>{[...data.weights].sort((a, b) => b.date.localeCompare(a.date)).map((item) => <TableRow key={item.id}><TableCell>{item.date}</TableCell><TableCell className="font-semibold tabular-nums">{fmt(item.weightKg)} kg</TableCell><TableCell>{item.bodyFatPct === undefined ? "—" : `${fmt(item.bodyFatPct)}%`}</TableCell><TableCell className="max-w-56 truncate">{item.notes || "—"}</TableCell><TableCell><Button type="button" variant="ghost" size="sm" onClick={() => onDelete(item.id)}>Delete</Button></TableCell></TableRow>)}</TableBody></Table></div> : <p className="text-sm text-muted-foreground">Measurements you add will be listed here.</p>}
    </Panel>
  </div>;
}

export function ActivitiesView({ activities, onDelete, onAdd }: { activities: Activity[]; onDelete: (id: string) => void; onAdd: () => void }) {
  const total = activities.reduce((sum, item) => sum + item.distanceKm, 0); const minutes = activities.reduce((sum, item) => sum + item.durationMin, 0);
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-3"><MetricCard title="Total distance" value={`${fmt(total)} km`} description={`Across ${activities.length} logged activities`} icon={Footprints} /><MetricCard title="Time active" value={`${Math.floor(minutes / 60)}h ${minutes % 60}m`} description="Recorded duration" icon={CalendarDays} /><MetricCard title="Activity types" value={`${new Set(activities.map((item) => item.type)).size}`} description="Distinct types logged" icon={ActivityIcon} /></div>
    <Panel title="Activity history" description="Manual activities you have recorded" action={<AddButton onClick={onAdd}>Log activity</AddButton>}>
      {activities.length ? <ActivityRows activities={[...activities].sort((a, b) => b.date.localeCompare(a.date))} onDelete={onDelete} /> : <Empty title="No activities recorded yet" description="Log your first session to see it here." action={<AddButton onClick={onAdd}>Log your first activity</AddButton>} />}
    </Panel>
    <Panel title="Beginner walk-run template" description="A simple optional starting point"><div className="flex gap-3"><Dumbbell className="mt-1 size-5 shrink-0 text-primary" /><p className="text-sm leading-6 text-muted-foreground">Warm up with a 5-minute walk, alternate 30–60 seconds of jogging with 3 minutes of walking at a pace that feels comfortable, then cool down with a 5-minute walk. Adjust intervals to your comfort and rest if you feel pain.</p></div></Panel>
  </div>;
}

export function GoalsView({ goals, onToggle, onAdd }: { goals: Goal[]; onToggle: (id: string) => void; onAdd: () => void }) {
  return <div className="space-y-6"><Panel title="Goal milestones" description="Create targets and mark them complete as you reach them." action={<AddButton onClick={onAdd}>New goal</AddButton>}><GoalProgress goals={goals} />{goals.length ? <GoalList goals={goals} onToggle={onToggle} /> : <Empty title="No goals yet" description="Start with a milestone that motivates you." action={<AddButton onClick={onAdd}>Create your first goal</AddButton>} />}</Panel></div>;
}

export function SettingsView({ data, onSave, onExport, onReset, children }: { data: FitTrackData; onSave: (profile: FitTrackData["profile"]) => void; onExport: (format: "json" | "csv") => void; onReset: () => void; children: ReactNode }) {
  const [profileError, setProfileError] = useState("");
  const saveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); const form = new FormData(event.currentTarget);
    const result = profileSchema.safeParse({ name: form.get("name"), startingWeightKg: Number(form.get("startingWeightKg")), targetWeightKg: Number(form.get("targetWeightKg")), heightCm: Number(form.get("heightCm")), timezone: form.get("timezone") });
    if (!result.success) { setProfileError(result.error.issues[0]?.message ?? "Check your profile settings."); return; }
    setProfileError(""); onSave(result.data);
  };
  return <div className="space-y-6">
    <Card className="shadow-sm"><form onSubmit={saveProfile}><CardHeader><CardTitle>Personal profile</CardTitle><CardDescription>These values are editable and used for your personal summaries.</CardDescription></CardHeader><CardContent className="space-y-5"><div className="grid gap-4 sm:grid-cols-2">
      <ProfileField name="name" label="Display name" defaultValue={data.profile.name} /><ProfileField name="startingWeightKg" label="Starting weight (kg)" defaultValue={String(data.profile.startingWeightKg)} type="number" /><ProfileField name="targetWeightKg" label="Target weight (kg)" defaultValue={String(data.profile.targetWeightKg)} type="number" /><ProfileField name="heightCm" label="Height (cm)" defaultValue={String(data.profile.heightCm)} type="number" /><ProfileField name="timezone" label="Timezone" defaultValue={data.profile.timezone} /><div className="space-y-2"><FieldLabel>Units</FieldLabel><Input value="Metric · kg, cm, km" disabled /></div>
    </div>{profileError && <FieldError>{profileError}</FieldError>}<Button type="submit">Save profile</Button></CardContent></form></Card>
    {children}
    <Panel title="Your data" description="Export or clear this browser’s local records."><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" onClick={() => onExport("csv")}><Download />Export CSV</Button><Button type="button" variant="outline" onClick={() => onExport("json")}><Download />Export JSON</Button><Button type="button" variant="destructive" onClick={onReset}>Clear local data</Button></div><p className="mt-4 text-sm text-muted-foreground">This preview stores health data in this browser only. It does not provide account authentication or cloud backup.</p></Panel>
    <Panel title="Connectivity" description="Wearable sync is not connected."><Badge variant="outline">Planned</Badge><p className="mt-3 text-sm text-muted-foreground">Manual activity logging is available now. Amazfit and Zepp public integration paths are not assumed; supported file imports and provider requirements need review before sync is implemented.</p></Panel>
  </div>;
}
function ProfileField({ name, label, defaultValue, type = "text" }: { name: string; label: string; defaultValue: string; type?: string }) {
  return <FormField id={`profile-${name}`} label={label} required><Input id={`profile-${name}`} name={name} type={type} defaultValue={defaultValue} min={type === "number" ? 1 : undefined} step={type === "number" ? "any" : undefined} required /></FormField>;
}
