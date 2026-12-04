"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Activity as ActivityIcon, ArrowUpRight, CalendarDays, Check, ChevronDown, CircleHelp, Download, Dumbbell, Footprints, Gauge, Heart, Home, Menu, MoreHorizontal, Plus, Settings, Target, TrendingDown, Weight, X } from "lucide-react";
import { AppDialog, AppearanceSettings, DashboardSkeleton, WeightChart } from "./ui";
import { activitySchema, bmi, downloadData, emptyData, formatPace, goalSchema, profileSchema, rollingAverage, weightSchema, type Activity, type FitTrackData, type Goal } from "@/lib/domain";

import { calendarDate, dateDaysBefore, subscribeClock } from "@/lib/calendar";
import { syncThemeColor } from "@/lib/appearance";
import { clearLocalData, getLocalSnapshot, subscribeLocal, updateLocalData } from "@/lib/local-store";

type View = "Overview" | "Weight" | "Activities" | "Goals" | "Settings";
type Dialog = "weight" | "activity" | "goal" | null;
const menu: { label: View; icon: typeof Home }[] = [{ label: "Overview", icon: Home }, { label: "Weight", icon: Weight }, { label: "Activities", icon: ActivityIcon }, { label: "Goals", icon: Target }, { label: "Settings", icon: Settings }];
const newId = () => crypto.randomUUID();
const fmt = (n: number, digits = 1) => new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
export default function HomePage() {
  const [view, setView] = useState<View>("Overview");
  const data = useSyncExternalStore(subscribeLocal, getLocalSnapshot, () => emptyData);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    syncThemeColor();
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(""), 2800); return () => window.clearTimeout(timer); }, [toast]);

  const sortedWeights = useMemo(() => [...data.weights].sort((a, b) => a.date.localeCompare(b.date)), [data.weights]);
  const latestWeight = sortedWeights.at(-1)?.weightKg ?? null;
  const startWeight = sortedWeights[0]?.weightKg ?? null;
  const currentDay = useSyncExternalStore(
    subscribeClock,
    () => calendarDate(Date.now(), data.profile.timezone),
    () => null,
  );
  const weekStart = currentDay === null ? null : dateDaysBefore(currentDay, 6);
  const weeklyActivities = weekStart && currentDay
    ? data.activities.filter(({ date }) => date >= weekStart && date <= currentDay)
    : [];
  const weeklyKm = weeklyActivities.reduce((total, activity) => total + activity.distanceKm, 0);
  const weeklyMin = weeklyActivities.reduce((total, activity) => total + activity.durationMin, 0);
  const chartData = sortedWeights.map((w) => ({ date: new Date(`${w.date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }), weight: w.weightKg }));

  const notify = (message: string) => { setToast(message); };
  const changeData = (update: (previous: FitTrackData) => FitTrackData) => {
    try {
      updateLocalData(update);
      return true;
    } catch {
      notify("Could not save. Check that browser storage is available and readable.");
      return false;
    }
  };
  const saveWeight = (form: FormData) => {
    const parsed = weightSchema.safeParse({ id: newId(), date: form.get("date"), weightKg: Number(form.get("weightKg")), bodyFatPct: form.get("bodyFatPct") ? Number(form.get("bodyFatPct")) : undefined, notes: form.get("notes") ?? "" });
    if (!parsed.success) { notify(parsed.error.issues[0]?.message ?? "Check the measurement values."); return; }
    if (!changeData((old) => ({ ...old, weights: [...old.weights, parsed.data] }))) return;
    setDialog(null);
    notify("Weight saved.");
  };
  const saveActivity = (form: FormData) => {
    const parsed = activitySchema.safeParse({ id: newId(), date: form.get("date"), type: form.get("type"), durationMin: Number(form.get("durationMin")), distanceKm: Number(form.get("distanceKm") || 0), notes: form.get("notes") ?? "", source: "manual" });
    if (!parsed.success) { notify(parsed.error.issues[0]?.message ?? "Check the activity details."); return; }
    if (!changeData((old) => ({ ...old, activities: [...old.activities, parsed.data] }))) return;
    setDialog(null);
    notify("Activity saved.");
  };
  const saveGoal = (form: FormData) => {
    const parsed = goalSchema.safeParse({ id: newId(), title: form.get("title"), target: Number(form.get("target")), unit: form.get("unit"), dueDate: form.get("dueDate") || undefined, done: false });
    if (!parsed.success) { notify(parsed.error.issues[0]?.message ?? "Check the goal details."); return; }
    if (!changeData((old) => ({ ...old, goals: [...old.goals, parsed.data] }))) return;
    setDialog(null);
    notify("Goal added.");
  };
  const removeWeight = (id: string) => { if (!changeData((old) => ({ ...old, weights: old.weights.filter((w) => w.id !== id) }))) return; notify("Weight entry deleted."); };
  const removeActivity = (id: string) => { if (!changeData((old) => ({ ...old, activities: old.activities.filter((a) => a.id !== id) }))) return; notify("Activity deleted."); };
  const toggleGoal = (id: string) => changeData((old) => ({
    ...old,
    goals: old.goals.map((goal) => goal.id === id ? { ...goal, done: !goal.done } : goal),
  }));

  return <main className="app-shell">
    <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
      <div className="brand"><div className="brand-mark"><ActivityIcon size={19} strokeWidth={2.7}/></div><span>fittrack</span><button className="icon-button sidebar-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>

      <nav className="side-nav" aria-label="Main navigation">{menu.map(({ label, icon: Icon }) => <button key={label} onClick={() => { setView(label); setMobileMenu(false); }} aria-current={view === label ? "page" : undefined} className={`nav-item ${view === label ? "active" : ""}`}><Icon size={18}/><span>{label}</span>{label === "Goals" && data.goals.length > 0 && <small>{data.goals.length}</small>}</button>)}</nav>
      <div className="sidebar-spacer"/>

      <button className="profile-switch" onClick={() => setView("Settings")}><div className="avatar">{data.profile.name.slice(0, 1).toUpperCase()}</div><div className="profile-text"><strong>{data.profile.name}</strong><span>Personal account</span></div><MoreHorizontal size={18}/></button>
    </aside>
    {mobileMenu && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileMenu(false)}/>}
    <section className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={20}/></button><div className="breadcrumb"><span className="breadcrumb-trail">Workspace /</span> <strong>{view}</strong></div><div className="top-actions"><span className="local-pill"><i/>Local mode</span><button className="icon-button help-button" aria-label="About local mode" title="Data stays in this browser"><CircleHelp size={18}/></button><div className="avatar avatar-small">{data.profile.name.slice(0, 1).toUpperCase()}</div></div></header>
      <div className="content">
        <div className="page-heading"><div><h1>{view === "Overview" ? "Overview" : view === "Settings" ? "Your profile" : view === "Activities" ? "Activity" : view === "Weight" ? "Weight" : "Your goals"}</h1><p>{view === "Overview" ? "Your weight, activity, and goals at a glance." : descriptions[view]}</p></div><button className="button-primary desktop-add" onClick={() => setDialog(view === "Weight" ? "weight" : view === "Goals" ? "goal" : "activity")}><Plus size={17}/>{view === "Weight" ? "Log weight" : view === "Goals" ? "Add a goal" : "Log activity"}</button></div>
        {view === "Overview" && (currentDay === null ? <DashboardSkeleton /> : <Overview data={data} latestWeight={latestWeight} startWeight={startWeight} weeklyKm={weeklyKm} weeklyMin={weeklyMin} weeklyCount={weeklyActivities.length} chartData={chartData} onView={setView} onAdd={setDialog} onToggleGoal={toggleGoal}/>)}
        {view === "Weight" && <WeightView data={data} latestWeight={latestWeight} latestDate={sortedWeights.at(-1)?.date} startWeight={startWeight} chartData={chartData} onDelete={removeWeight} onAdd={() => setDialog("weight")}/>}
        {view === "Activities" && <ActivitiesView activities={data.activities} onDelete={removeActivity} onAdd={() => setDialog("activity")}/>}
        {view === "Goals" && <GoalsView goals={data.goals} onToggle={toggleGoal} onAdd={() => setDialog("goal")}/>}
        {view === "Settings" && <SettingsView data={data} onSave={(next) => { if (changeData((old) => ({ ...old, profile: next }))) notify("Profile updated."); }} onExport={(format) => downloadData(data, format)} onReset={() => setConfirmReset(true)}/>}
        <footer className="footer"><span>Data stored on this device</span></footer>
      </div>
      <button className="quick-add" aria-label="Quick add" onClick={() => setDialog("activity")}><Plus size={23}/></button>
      <nav className="mobile-tabs" aria-label="Mobile navigation">{[{tab:"Home",view:"Overview" as View,icon:Home},{tab:"Activity",view:"Activities" as View,icon:ActivityIcon},{tab:"Quick Add",view:null,icon:Plus},{tab:"Progress",view:"Weight" as View,icon:TrendingDown},{tab:"Profile",view:"Settings" as View,icon:Settings}].map(({ tab, view:target, icon:Icon }) => <button key={tab} aria-label={tab} onClick={() => target ? setView(target) : setDialog("activity")} aria-current={view === target ? "page" : undefined} className={view === target ? "selected" : ""}><Icon size={19}/><span>{tab}</span></button>)}</nav>
    </section>
    {dialog && <DialogShell title={dialog === "weight" ? "Log weight" : dialog === "activity" ? "Log activity" : "Create a goal"} onClose={() => setDialog(null)} onSubmit={dialog === "weight" ? saveWeight : dialog === "activity" ? saveActivity : saveGoal} kind={dialog} defaultDate={currentDay ?? ""} feedback={toast}/>}
    {confirmReset && (
      <AppDialog title="Clear this browser’s data?" onClose={() => setConfirmReset(false)} confirmation>
        <p id="reset-copy">This removes your FITTRACK records saved in this browser. This action cannot be undone.</p>
        {toast && <p className="dialog-feedback" role="status">{toast}</p>}
        <div className="modal-foot">
          <button className="button-secondary" onClick={() => setConfirmReset(false)}>Cancel</button>
          <button className="button-danger" onClick={() => {
            try {
              clearLocalData();
              setConfirmReset(false);
              notify("Local data cleared.");
            } catch {
              notify("Could not clear browser storage.");
            }
          }}>Clear data</button>
        </div>
      </AppDialog>
    )}
    {toast && !dialog && !confirmReset && <div className="toast" role="status">{toast}</div>}
  </main>;
}

const descriptions: Record<View, string> = { Overview: "Your health and activity at a glance.", Weight: "Track your trend, one measurement at a time.", Activities: "Your movement, recorded your way.", Goals: "Keep your next milestone in view.", Settings: "Personalize how you track your progress." };

function Overview({ data, latestWeight, startWeight, weeklyKm, weeklyMin, weeklyCount, chartData, onView, onAdd, onToggleGoal }: { data: FitTrackData; latestWeight: number | null; startWeight: number | null; weeklyKm: number; weeklyMin: number; weeklyCount: number; chartData: {date:string;weight:number}[]; onView:(v:View)=>void; onAdd:(d:Dialog)=>void; onToggleGoal:(id:string)=>void }) {
 const weightChange = latestWeight !== null && startWeight !== null ? latestWeight - startWeight : null;
 return <>
  <section className="metric-grid">
   <MetricCard title="Current weight" icon={Weight} value={latestWeight === null ? "—" : `${fmt(latestWeight)} kg`} foot={latestWeight === null ? "No measurements yet" : "Most recent measurement"} featured onClick={() => onView("Weight")}/>
   <MetricCard title="Change from first log" icon={TrendingDown} value={weightChange === null ? "—" : `${weightChange > 0 ? "+" : ""}${fmt(weightChange)} kg`} foot={weightChange === null ? "Build your trend over time" : "Since your first entry"} onClick={() => onView("Weight")}/>
   <MetricCard title="Distance · 7 days" icon={Footprints} value={`${fmt(weeklyKm)} km`} foot={`${weeklyCount} activities logged`} onClick={() => onView("Activities")}/>
   <MetricCard title="Workout time · 7 days" icon={CalendarDays} value={`${Math.floor(weeklyMin/60)}h ${weeklyMin%60}m`} foot="Across recorded activities" onClick={() => onView("Activities")}/>
  </section>
  <div className="dashboard-grid"><section className="panel trend-panel"><div className="panel-head"><div><h2>Weight trend</h2><p>Your logged measurements over time</p></div><button className="text-link" onClick={() => onView("Weight")}>View history <ArrowUpRight size={14}/></button></div>
   {chartData.length > 1 ? <WeightChart data={chartData} /> : <EmptyChart onAdd={() => onAdd("weight")} title={chartData.length === 0 ? "Your trend starts here" : "Add one more measurement"} text={chartData.length === 0 ? "Log a weight to see your progress take shape." : "Two or more entries will show your weight trend."} action="Log weight"/>}
   <div className="chart-foot"><span><i className="legend-dot"/> Weight</span><span>{data.weights.length} measurement{data.weights.length === 1 ? "" : "s"}</span></div>
  </section><section className="panel week-panel"><div className="panel-head"><div><h2>Workout summary</h2><p>Last 7 days</p></div><span className="panel-icon"><Footprints size={17}/></span></div><div className="week-total">{fmt(weeklyKm)} <small>km</small></div><p className="week-caption">of activity distance logged</p><div className="week-progress" role="progressbar" aria-label="Distance toward the 3 km starter goal" aria-valuemin={0} aria-valuemax={3} aria-valuenow={Math.min(3, weeklyKm)}><span style={{width:`${Math.min(100,weeklyKm/3*100)}%`}}/></div><div className="week-scale"><span>0 km</span><span>3 km starter goal</span></div><div className="week-divider"/><div className="week-stat"><span><ActivityIcon size={15}/> Workouts</span><strong>{weeklyCount}</strong></div><div className="week-stat"><span><Gauge size={15}/> Active time</span><strong>{weeklyMin} min</strong></div><button className="button-secondary full-button" onClick={() => onAdd("activity")}><Plus size={15}/> Log activity</button></section></div>
  <div className="lower-grid"><section className="panel goal-panel"><div className="panel-head"><div><h2>Goals</h2></div><button className="text-link" onClick={() => onView("Goals")}>All goals <ArrowUpRight size={14}/></button></div><GoalProgress goals={data.goals} />{data.goals.length ? <div className="goal-list">{data.goals.slice(0,3).map((g)=><GoalRow key={g.id} goal={g} onToggle={onToggleGoal}/>)}</div> : <EmptyInline icon={Target} title="Set a goal that feels right for you" action="Create goal" onClick={() => onAdd("goal")}/>}</section>
   <section className="panel snapshot-panel"><div className="panel-head"><div><h2>Your snapshot</h2><p>Based on information you provide</p></div><span className="panel-icon"><Heart size={17}/></span></div><div className="snapshot-item"><span>First weight log</span><strong>{startWeight === null ? "Not recorded" : `${fmt(startWeight)} kg`}</strong></div><div className="snapshot-item"><span>7-day average</span><strong>{rollingAverage(data.weights) === null ? "—" : `${fmt(rollingAverage(data.weights)!)} kg`}</strong></div><div className="snapshot-item"><span>BMI</span><strong>{bmi(latestWeight, data.profile.heightCm) === null ? "—" : fmt(bmi(latestWeight, data.profile.heightCm)!, 1)}</strong></div><p className="snapshot-note">{latestWeight === null ? "Add a weight measurement to see your personal snapshot." : "BMI is a general screening measure, not a medical assessment."}</p></section></div>
  <section className="panel recent-panel"><div className="panel-head"><div><h2>Recent activity</h2><p>Latest sessions you’ve recorded</p></div><button className="text-link" onClick={() => onView("Activities")}>See all <ArrowUpRight size={14}/></button></div>{data.activities.length ? <ActivityList activities={[...data.activities].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4)} /> : <EmptyInline icon={Footprints} title="Your first walk belongs here" action="Log activity" onClick={() => onAdd("activity")}/>}</section>
 </>;
}

function MetricCard({ title, icon: Icon, value, foot, featured = false, onClick }: {
  title: string; icon: typeof Home; value: string; foot: string; featured?: boolean; onClick: () => void;
}) {
  return (
    <button className={featured ? "metric-card featured" : "metric-card"} onClick={onClick}>
      <div className="metric-top"><span>{title}</span><span className="metric-icon"><Icon size={18} /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">{foot}<ArrowUpRight size={15} aria-hidden="true" /></div>
    </button>
  );
}
function GoalProgress({ goals }: { goals: Goal[] }) {
  if (!goals.length) return null;
  const completed = goals.filter((goal) => goal.done).length;
  return (
    <div className="goal-progress">
      <strong>{completed} of {goals.length} goals completed</strong>
      <div className="goal-progress-track" role="progressbar" aria-label="Goals completed"
        aria-valuemin={0} aria-valuemax={goals.length} aria-valuenow={completed}>
        <span style={{ width: `${completed / goals.length * 100}%` }} />
      </div>
    </div>
  );
}
function EmptyChart({title,text,action,onAdd}:{title:string;text:string;action:string;onAdd:()=>void}) {return <div className="chart-empty"><div className="chart-empty-icon"><TrendingDown size={20}/></div><strong>{title}</strong><p>{text}</p><button className="text-link" onClick={onAdd}>{action} <ArrowUpRight size={14}/></button></div>;}
function EmptyInline({icon:Icon,title,action,onClick}:{icon:typeof Home;title:string;action:string;onClick:()=>void}) {return <div className="empty-inline"><span className="empty-inline-icon"><Icon size={19}/></span><div><strong>{title}</strong><button className="text-link" onClick={onClick}>{action} <ArrowUpRight size={14}/></button></div></div>;}
function GoalRow({goal,onToggle}:{goal:Goal;onToggle:(id:string)=>void}) {return <div className={`goal-row ${goal.done?"goal-done":""}`}><button className="goal-check" aria-label={goal.done?"Mark goal incomplete":"Complete goal"} onClick={()=>onToggle(goal.id)}>{goal.done&&<Check size={13}/>}</button><div className="goal-main"><strong>{goal.title}</strong><span>Target {fmt(goal.target)} {goal.unit}{goal.dueDate?` · ${goal.dueDate}`:""}</span></div><span className={`goal-status ${goal.done?"completed":""}`}>{goal.done?"Completed":"In progress"}</span></div>;}
function ActivityList({activities,onDelete}:{activities:Activity[];onDelete?:(id:string)=>void}) {return <div className="activity-list">{activities.map(a=>{const pace = formatPace(a.durationMin, a.distanceKm);return <div className="activity-row" key={a.id}><span className="activity-type-icon"><Footprints size={18}/></span><div className="activity-main"><strong>{a.type}</strong><span>{new Date(`${a.date}T00:00:00`).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})} · {a.durationMin} min</span></div><div className="activity-distance"><strong>{fmt(a.distanceKm)} km</strong><span>{pace}</span></div>{onDelete&&<button className="icon-button delete-button" aria-label={`Delete ${a.type}`} onClick={()=>onDelete(a.id)}><X size={16}/></button>}</div>})}</div>;}

function WeightView({data,latestWeight,latestDate,startWeight,chartData,onDelete,onAdd}:{data:FitTrackData;latestWeight:number|null;latestDate?:string;startWeight:number|null;chartData:{date:string;weight:number}[];onDelete:(id:string)=>void;onAdd:()=>void}) {return <><div className="weight-summary"><div className="panel summary-box"><span>Latest measurement</span><strong>{latestWeight===null?"—":`${fmt(latestWeight)} kg`}</strong><small>{latestDate??"No measurement yet"}</small></div><div className="panel summary-box"><span>Change from first log</span><strong>{latestWeight===null||startWeight===null?"—":`${fmt(latestWeight-startWeight)} kg`}</strong><small>{startWeight===null?"Start by logging a weight":`First log ${fmt(startWeight)} kg`}</small></div><div className="panel summary-box"><span>7-day average</span><strong>{rollingAverage(data.weights)===null?"—":`${fmt(rollingAverage(data.weights)!)} kg`}</strong><small>Average of daily summaries</small></div></div><section className="panel large-chart-panel"><div className="panel-head"><div><h2>Weight history</h2><p>Daily summary uses the average if you log more than once in a day.</p></div><button className="button-secondary" onClick={onAdd}><Plus size={15}/> Add entry</button></div>{chartData.length>1?<WeightChart data={chartData} large />:<EmptyChart title={data.weights.length?"Add another measurement":"No measurements yet"} text="Your actual measurements will appear here." action="Log weight" onAdd={onAdd}/>}</section><section className="panel table-panel"><div className="panel-head"><div><h2>Measurement history</h2><p>{data.weights.length} entries</p></div></div>{data.weights.length?<div className="table-scroll"><table><thead><tr><th>Date</th><th>Weight</th><th>Body fat</th><th>Notes</th><th/></tr></thead><tbody>{[...data.weights].sort((a,b)=>b.date.localeCompare(a.date)).map(w=><tr key={w.id}><td>{w.date}</td><td className="table-strong">{fmt(w.weightKg)} kg</td><td>{w.bodyFatPct===undefined?"—":`${fmt(w.bodyFatPct)}%`}</td><td>{w.notes||"—"}</td><td><button className="text-danger" onClick={()=>onDelete(w.id)}>Delete</button></td></tr>)}</tbody></table></div>:<p className="table-empty">Measurements you add will be listed here.</p>}</section></>;}
function ActivitiesView({activities,onDelete,onAdd}:{activities:Activity[];onDelete:(id:string)=>void;onAdd:()=>void}) {const total=activities.reduce((s,a)=>s+a.distanceKm,0);const minutes=activities.reduce((s,a)=>s+a.durationMin,0);return <><div className="weight-summary"><div className="panel summary-box"><span>Total distance</span><strong>{fmt(total)} km</strong><small>Across {activities.length} logged activities</small></div><div className="panel summary-box"><span>Time active</span><strong>{Math.floor(minutes/60)}h {minutes%60}m</strong><small>Recorded duration</small></div><div className="panel summary-box"><span>Activity types</span><strong>{new Set(activities.map(a=>a.type)).size}</strong><small>Distinct types logged</small></div></div><section className="panel table-panel" aria-labelledby="activity-history"><div className="panel-head"><div><h2 id="activity-history">Activity history</h2><p>Manual activities you have recorded</p></div><button className="button-secondary" onClick={onAdd}><Plus size={15}/> Log activity</button></div>{activities.length?<ActivityList activities={[...activities].sort((a,b)=>b.date.localeCompare(a.date))} onDelete={onDelete}/>:<EmptyInline icon={Footprints} title="No activities recorded yet" action="Log your first activity" onClick={onAdd}/>}</section><section className="panel planner-panel"><div className="planner-icon"><Dumbbell size={19}/></div><div><h2>Beginner walk-run template</h2><p>Warm up with a 5-minute walk, alternate 30–60 seconds of jogging with 3 minutes of walking at a pace that feels comfortable, then cool down with a 5-minute walk. Adjust intervals to your comfort and rest if you feel pain.</p></div></section></>;}
function GoalsView({goals,onToggle,onAdd}:{goals:Goal[];onToggle:(id:string)=>void;onAdd:()=>void}) {return <><div className="panel goals-intro"><div className="goals-intro-icon"><Target size={20}/></div><div><h2>Goal milestones</h2><p>Create targets and mark them complete as you reach them.</p></div><button className="button-primary" onClick={onAdd}><Plus size={16}/> New goal</button></div><section className="panel table-panel"><div className="panel-head"><div><h2>Active goals</h2><p>{goals.filter(g=>!g.done).length} in progress · {goals.filter(g=>g.done).length} completed</p></div></div><GoalProgress goals={goals} />{goals.length?<div className="goal-list goals-page">{goals.map(g=><GoalRow key={g.id} goal={g} onToggle={onToggle}/>)}</div>:<EmptyInline icon={Target} title="No goals yet. Start with a milestone that motivates you." action="Create your first goal" onClick={onAdd}/>}</section></>;}
function SettingsView({data,onSave,onExport,onReset}:{data:FitTrackData;onSave:(p:FitTrackData["profile"])=>void;onExport:(f:"json"|"csv")=>void;onReset:()=>void}) {const [profileError, setProfileError] = useState(""); return <><form className="panel settings-form" onSubmit={(event)=>{event.preventDefault();const f=new FormData(event.currentTarget);const result = profileSchema.safeParse({
    name: f.get("name"), startingWeightKg: Number(f.get("startingWeightKg")),
    targetWeightKg: Number(f.get("targetWeightKg")), heightCm: Number(f.get("heightCm")),
    timezone: f.get("timezone"),
  });
  if (!result.success) {
    setProfileError(result.error.issues[0]?.message ?? "Check your profile settings.");
    return;
  }
  setProfileError("");
  onSave(result.data);}}><div className="panel-head"><div><h2>Personal profile</h2><p>These values are editable and used for your personal summaries.</p></div></div><div className="form-grid"><Field name="name" label="Display name" defaultValue={data.profile.name}/><Field name="startingWeightKg" label="Starting weight (kg)" defaultValue={String(data.profile.startingWeightKg)} type="number"/><Field name="targetWeightKg" label="Target weight (kg)" defaultValue={String(data.profile.targetWeightKg)} type="number"/><Field name="heightCm" label="Height (cm)" defaultValue={String(data.profile.heightCm)} type="number"/><Field name="timezone" label="Timezone" defaultValue={data.profile.timezone}/><div className="form-field"><label>Units</label><div className="disabled-select">Metric · kg, cm, km <ChevronDown size={14}/></div></div></div>{profileError && <p role="alert">{profileError}</p>}<button className="button-primary" type="submit">Save profile</button></form><AppearanceSettings /><section className="panel settings-form"><div className="panel-head"><div><h2>Your data</h2><p>Export or clear this browser’s local records.</p></div></div><div className="export-actions"><button className="button-secondary" onClick={()=>onExport("csv")}><Download size={15}/> Export CSV</button><button className="button-secondary" onClick={()=>onExport("json")}><Download size={15}/> Export JSON</button><button className="button-danger" onClick={onReset}>Clear local data</button></div><div className="privacy-note"><CircleHelp size={16}/><span>This preview stores health data in this browser only. It does not provide account authentication or cloud backup.</span></div></section><section className="panel settings-form"><div className="panel-head"><div><h2>Connectivity</h2><p>Wearable sync is not connected.</p></div><span className="coming-pill">PLANNED</span></div><p className="plain-copy">Manual activity logging is available now. Amazfit and Zepp public integration paths are not assumed; supported file imports and provider requirements need review before sync is implemented.</p></section></>;}
function Field({name,label,defaultValue,type="text"}:{name:string;label:string;defaultValue:string;type?:string}) {return <div className="form-field"><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} defaultValue={defaultValue} min={name==="distanceKm"||name==="bodyFatPct"?0:type==="number"?1:undefined} step={type==="number"?"any":undefined} required={name!=="bodyFatPct"&&name!=="dueDate"}/></div>;}
function DialogShell({ title, onClose, onSubmit, kind, defaultDate, feedback }: {
  title: string; onClose: () => void; onSubmit: (form: FormData) => void;
  kind: Exclude<Dialog, null>; defaultDate: string; feedback: string;
}) {
  return <AppDialog title={title} onClose={onClose}>
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(new FormData(event.currentTarget)); }}>
     {kind==="weight"?<><div className="form-grid"><Field name="date" label="Date" defaultValue={defaultDate} type="date"/><Field name="weightKg" label="Weight (kg)" defaultValue="" type="number"/><Field name="bodyFatPct" label="Body fat % · optional" defaultValue="" type="number"/><div className="form-field full-field"><label htmlFor="notes">Notes · optional</label><textarea id="notes" name="notes" rows={3}/></div></div></>:kind==="activity"?<><div className="form-grid"><div className="form-field"><label htmlFor="type">Activity</label><select id="type" name="type" defaultValue="Walking">{["Walking","Outdoor run","Walk-run","Treadmill","Cycling","Swimming","Strength","Other"].map(t=><option key={t}>{t}</option>)}</select></div><Field name="date" label="Date" defaultValue={defaultDate} type="date"/><Field name="durationMin" label="Duration (minutes)" defaultValue="" type="number"/><Field name="distanceKm" label="Distance (km) · enter 0 if not applicable" defaultValue="0" type="number"/><div className="form-field full-field"><label htmlFor="notes">Notes · optional</label><textarea id="notes" name="notes" rows={3}/></div></div></>:<div className="form-grid"><Field name="title" label="Goal name" defaultValue=""/><Field name="target" label="Target" defaultValue="" type="number"/><div className="form-field"><label htmlFor="unit">Unit</label><select id="unit" name="unit"><option value="kg">kg</option><option value="km">km</option><option value="workouts">workouts</option></select></div><Field name="dueDate" label="Target date · optional" defaultValue="" type="date"/></div>}{feedback && <p className="dialog-feedback" role="status">{feedback}</p>}<div className="modal-foot"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button className="button-primary" type="submit"><Check size={16}/> Save</button></div></form>
  </AppDialog>;
}
