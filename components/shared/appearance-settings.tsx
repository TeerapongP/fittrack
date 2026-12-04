"use client";

import { useSyncExternalStore } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { changeTheme, defaultTheme, readTheme, subscribeTheme } from "@/lib/appearance";

export function AppearanceSettings() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, defaultTheme);

  return (
    <Card className="shadow-sm">
      <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Choose how FITTRACK looks on this device.</CardDescription></CardHeader>
      <CardContent>
      <Field orientation="horizontal" className="min-h-12 items-center justify-between">
      <FieldLabel htmlFor="theme">Dark mode</FieldLabel>
      <Switch
        id="theme"
        checked={theme === "dark"}
        onCheckedChange={(enabled) => changeTheme(enabled ? "dark" : "light")}
        aria-label="Dark mode"
      />
      </Field>
      </CardContent>
    </Card>
  );
}
