"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { Check, X } from "lucide-react";
import type { FormEvent } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { FormField } from "@/components/shared/form-field";
import { DatePicker } from "@/components/shared/date-picker";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type EntryKind = "weight" | "activity" | "goal";

function NumberField({
  name,
  label,
  defaultValue = "",
  min,
  required = true,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  min?: number;
  required?: boolean;
}) {
  const id = `entry-${name}`;
  return (
    <FormField id={id} label={label} required={required}>
      <Input
        id={id}
        name={name}
        type="number"
        defaultValue={defaultValue}
        min={min}
        step="any"
        required={required}
        inputMode="decimal"
      />
    </FormField>
  );
}

function ActivitySelect() {
  const id = "entry-type";
  return (
    <FormField id={id} label="Activity" required>
      <Select name="type" defaultValue="Walking" required>
        <SelectTrigger id={id}>
          <SelectValue placeholder="Choose an activity" />
        </SelectTrigger>
        <SelectContent>
          {["Walking", "Outdoor run", "Walk-run", "Treadmill", "Cycling", "Swimming", "Strength", "Other"].map((type) => (
            <SelectItem key={type} value={type}>{type}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );
}

function GoalUnitSelect() {
  const id = "entry-unit";
  return (
    <FormField id={id} label="Unit" required>
      <Select name="unit" defaultValue="kg" required>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="kg">kg</SelectItem>
          <SelectItem value="km">km</SelectItem>
          <SelectItem value="workouts">workouts</SelectItem>
        </SelectContent>
      </Select>
    </FormField>
  );
}

function EntryFields({ kind, defaultDate }: { kind: EntryKind; defaultDate: string }) {
  if (kind === "weight") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <DatePicker id="entry-date" name="date" label="Date" defaultValue={defaultDate} required />
        <NumberField name="weightKg" label="Weight (kg)" min={1} />
        <NumberField name="bodyFatPct" label="Body fat % · optional" min={0} required={false} />
        <div className="sm:col-span-2">
          <FormField id="entry-notes" label="Notes · optional">
            <Textarea id="entry-notes" name="notes" maxLength={500} rows={3} />
          </FormField>
        </div>
      </div>
    );
  }

  if (kind === "activity") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <ActivitySelect />
        <DatePicker id="entry-date" name="date" label="Date" defaultValue={defaultDate} required />
        <NumberField name="durationMin" label="Duration (minutes)" min={1} />
        <NumberField name="distanceKm" label="Distance (km) · enter 0 if not applicable" defaultValue="0" min={0} />
        <div className="sm:col-span-2">
          <FormField id="entry-notes" label="Notes · optional">
            <Textarea id="entry-notes" name="notes" maxLength={500} rows={3} />
          </FormField>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id="entry-title" label="Goal name" required>
        <Input id="entry-title" name="title" maxLength={80} required />
      </FormField>
      <NumberField name="target" label="Target" min={0.000001} />
      <GoalUnitSelect />
      <DatePicker id="entry-due-date" name="dueDate" label="Target date · optional" />
    </div>
  );
}

function EntryForm({
  kind,
  defaultDate,
  feedback,
  onClose,
  onSubmit,
}: {
  kind: EntryKind;
  defaultDate: string;
  feedback: string;
  onClose: () => void;
  onSubmit: (form: FormData) => void;
}) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  };
  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col">
      <div className="space-y-5 p-4 pt-5 sm:p-6">
        <EntryFields kind={kind} defaultDate={defaultDate} />
        {feedback && (
          <Alert variant="destructive" role="status">
            <AlertTitle>Unable to save</AlertTitle>
            <AlertDescription>{feedback}</AlertDescription>
          </Alert>
        )}
      </div>
      <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t bg-card/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur sm:flex-row sm:justify-end sm:p-5">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          <Check aria-hidden="true" /> Save
        </Button>
      </div>
    </form>
  );
}

export function EntryDialog({
  kind,
  defaultDate,
  feedback,
  onClose,
  onSubmit,
}: {
  kind: EntryKind;
  defaultDate: string;
  feedback: string;
  onClose: () => void;
  onSubmit: (form: FormData) => void;
}) {
  const isMobile = useIsMobile();
  const title = kind === "weight" ? "Log weight" : kind === "activity" ? "Log activity" : "Create a goal";
  const description = kind === "weight"
    ? "Record a measurement to update your personal trend."
    : kind === "activity"
      ? "Add a workout to your activity history."
      : "Choose a clear milestone you can track over time.";
  const form = <EntryForm kind={kind} defaultDate={defaultDate} feedback={feedback} onClose={onClose} onSubmit={onSubmit} />;

  if (isMobile) {
    return (
      <Drawer open onOpenChange={(open) => { if (!open) onClose(); }} showSwipeHandle>
        <DrawerContent className="max-h-[94dvh] rounded-t-2xl">
          <DrawerHeader className="relative pr-14 text-left">
            <DrawerTitle className="text-lg font-semibold">{title}</DrawerTitle>
            <DrawerDescription>{description}</DrawerDescription>
            <DrawerClose render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Close dialog" className="absolute right-3 top-3" />}>
              <X aria-hidden="true" />
            </DrawerClose>
          </DrawerHeader>
          <div className="min-h-0 flex-1 overflow-y-auto">{form}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] max-w-2xl gap-0 overflow-y-auto p-0 sm:max-w-2xl">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-lg font-semibold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {form}
      </DialogContent>
    </Dialog>
  );
}
