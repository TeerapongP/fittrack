
"use client";

import { useEffect, useId, useRef, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { changeTheme, defaultTheme, readTheme, subscribeTheme } from "@/lib/appearance";

export function AppearanceSettings() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, defaultTheme);
  return (
    <section className="panel settings-form" aria-labelledby="appearance-title">
      <div className="panel-head">
        <div>
          <h2 id="appearance-title">Appearance</h2>
          <p>Choose how FITTRACK looks on this device.</p>
        </div>
      </div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="theme">Color theme</label>
          <select id="theme" value={theme} onChange={(event) => changeTheme(event.target.value === "dark" ? "dark" : "light")}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
      </div>
    </section>
  );
}

function cycleDialogFocus(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;

  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
    "button:enabled, input:enabled:not([type=hidden]), select:enabled, textarea:enabled, a[href], [tabindex]",
  )).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
  if (!controls.length) return;

  // WebKit can skip buttons unless full keyboard access is enabled.
  const current = controls.findIndex((element) => element === document.activeElement);
  const direction = event.shiftKey ? -1 : 1;
  const next = current < 0
    ? (event.shiftKey ? controls.length - 1 : 0)
    : (current + direction + controls.length) % controls.length;
  event.preventDefault();
  controls[next].focus();
}

export function AppDialog({ title, onClose, children, confirmation = false }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  confirmation?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={confirmation ? "modal confirm-modal" : "modal"}
      role={confirmation ? "alertdialog" : undefined}
      aria-labelledby={titleId}
      aria-describedby={confirmation ? "reset-copy" : undefined}
      onKeyDown={cycleDialogFocus}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
    >
      <div className="modal-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
      </div>
      {children}
    </dialog>
  );
}

export type WeightPoint = { date: string; weight: number };

export function WeightChart({ data, large = false }: { data: WeightPoint[]; large?: boolean }) {
  return (
    <div className={large ? "chart-wrap large" : "chart-wrap"}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart data={data} title="Weight measurements over time" accessibilityLayer margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} tickMargin={8} />
          <YAxis width={40} domain={["dataMin - 2", "dataMax + 2"]} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "var(--radius-control)" }}
            itemStyle={{ color: "var(--popover-foreground)" }}
            labelStyle={{ color: "var(--muted-foreground)" }}
            formatter={(value) => [`${value} kg`, "Weight"]}
          />
          <Area type="monotone" dataKey="weight" name="Weight" stroke="var(--chart-1)" strokeWidth={3} fill="var(--chart-fill)"
            activeDot={{ r: 5, fill: "var(--chart-2)", stroke: "var(--chart-1)", strokeWidth: 2 }} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" aria-busy="true">
      <div className="metric-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((item) => (
          <div className={item === 0 ? "metric-card featured" : "metric-card"} key={item}>
            <span className="skeleton-line short" />
            <span className="skeleton-line" />
            <span className="skeleton-line short" />
          </div>
        ))}
      </div>
      <div className="dashboard-grid" aria-hidden="true">
        {[0, 1].map((item) => (
          <div className="panel skeleton-panel" key={item}>
            <span className="skeleton-line short" />
            <span className="skeleton-line block" />
          </div>
        ))}
      </div>
    </div>
  );
}
