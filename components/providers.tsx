"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { defaultTheme, readTheme, subscribeTheme } from "@/lib/appearance";

export function AppProviders({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, defaultTheme);

  return (
    <TooltipProvider delay={350}>
      {children}
      <Toaster theme={theme} position="top-right" closeButton />
    </TooltipProvider>
  );
}
