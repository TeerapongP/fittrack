"use client";

import type { ReactNode } from "react";
import {
  Activity,
  CircleHelp,
  Footprints,
  Home,
  Plus,
  Settings,
  TrendingDown,
  Weight,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type View = "Overview" | "Weight" | "Activities" | "Goals" | "Settings";

const navigation: { label: View; icon: typeof Home }[] = [
  { label: "Overview", icon: Home },
  { label: "Weight", icon: Weight },
  { label: "Activities", icon: Activity },
  { label: "Goals", icon: TrendingDown },
  { label: "Settings", icon: Settings },
];

const mobileNavigation: { label: string; view: View | null; icon: typeof Home }[] = [
  { label: "Home", view: "Overview", icon: Home },
  { label: "Activity", view: "Activities", icon: Footprints },
  { label: "Quick Add", view: null, icon: Plus },
  { label: "Progress", view: "Weight", icon: TrendingDown },
  { label: "Profile", view: "Settings", icon: Settings },
];

function SidebarNavigation({
  view,
  activityCount,
  goalCount,
  profileName,
  onView,
}: {
  view: View;
  activityCount: number;
  goalCount: number;
  profileName: string;
  onView: (view: View) => void;
}) {
  const { setOpenMobile } = useSidebar();
  const navigate = (destination: View) => {
    onView(destination);
    setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="offcanvas" variant="sidebar">
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Activity aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-bold tracking-tight">fittrack</span>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <nav aria-label="Main navigation">
              <SidebarMenu>
                {navigation.map(({ label, icon: Icon }) => (
                  <SidebarMenuItem key={label}>
                    <SidebarMenuButton
                      size="lg"
                      isActive={view === label}
                      onClick={() => navigate(label)}
                      aria-current={view === label ? "page" : undefined}
                    >
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </SidebarMenuButton>
                    {label === "Activities" && activityCount > 0 && <SidebarMenuBadge>{activityCount}</SidebarMenuBadge>}
                    {label === "Goals" && goalCount > 0 && <SidebarMenuBadge>{goalCount}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              onClick={() => navigate("Settings")}
              aria-label={`Profile settings for ${profileName}`}
            >
              <Avatar className="size-9 rounded-xl">
                <AvatarFallback className="rounded-xl bg-accent font-semibold text-accent-foreground">
                  {profileName.slice(0, 1).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="flex min-w-0 flex-col items-start gap-0.5">
                <span className="max-w-40 truncate font-medium">{profileName}</span>
                <span className="text-xs text-muted-foreground">Personal account</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export function AppShell({
  view,
  profileName,
  activityCount,
  goalCount,
  onView,
  onQuickAdd,
  children,
}: {
  view: View;
  profileName: string;
  activityCount: number;
  goalCount: number;
  onView: (view: View) => void;
  onQuickAdd: () => void;
  children: ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen>
      <SidebarNavigation
        view={view}
        profileName={profileName}
        activityCount={activityCount}
        goalCount={goalCount}
        onView={onView}
      />
      <SidebarInset className="min-h-dvh min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80 sm:px-6">
          <SidebarTrigger aria-label="Open menu" className="md:hidden" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden sm:block">FITTRACK</BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:block" />
              <BreadcrumbItem><BreadcrumbPage>{view}</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1 font-medium">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Local mode
            </Badge>
            <Tooltip>
              <TooltipTrigger
                render={<Button type="button" variant="ghost" size="icon-sm" aria-label="About local mode" />}
              >
                <CircleHelp aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>Data is stored in this browser.</TooltipContent>
            </Tooltip>
          </div>
        </header>
        <div className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{view === "Overview" ? "Overview" : view === "Settings" ? "Your profile" : view === "Activities" ? "Activity" : view === "Weight" ? "Weight" : "Your goals"}</h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                {view === "Overview" ? "Your weight, activity, and goals at a glance." : descriptions[view]}
              </p>
            </div>
            <Button type="button" className="hidden sm:inline-flex" onClick={onQuickAdd}>
              <Plus aria-hidden="true" />
              {view === "Weight" ? "Log weight" : view === "Goals" ? "Add a goal" : "Log activity"}
            </Button>
          </div>
          {children}
        </div>
      </SidebarInset>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-end border-t bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 shadow-[0_-4px_20px_rgb(15_23_42/0.06)] backdrop-blur md:hidden"
      >
        {mobileNavigation.map(({ label, view: destination, icon: Icon }) => {
          const active = destination !== null && destination === view;
          return (
            <Button
              key={label}
              type="button"
              variant={label === "Quick Add" ? "default" : active ? "secondary" : "ghost"}
              size={label === "Quick Add" ? "icon" : "default"}
              className={label === "Quick Add"
                ? "-translate-y-3 mx-auto rounded-full shadow-lg ring-4 ring-background"
                : "h-12 min-w-0 flex-col gap-0.5 rounded-xl px-1 text-[11px] font-medium"}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              onClick={() => destination ? onView(destination) : onQuickAdd()}
            >
              <Icon aria-hidden="true" className={label === "Quick Add" ? "size-5" : "size-4"} />
              {label !== "Quick Add" && <span className="truncate">{label}</span>}
            </Button>
          );
        })}
      </nav>
    </SidebarProvider>
  );
}

const descriptions: Record<View, string> = {
  Overview: "Your health and activity at a glance.",
  Weight: "Track your trend, one measurement at a time.",
  Activities: "Your movement, recorded your way.",
  Goals: "Keep your next milestone in view.",
  Settings: "Personalize how you track your progress.",
};
