import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  featured = false,
  onClick,
}: {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  featured?: boolean;
  onClick?: () => void;
}) {
  return (
    <Card role="group" aria-label={title} className={featured ? "border-primary bg-primary text-primary-foreground shadow-md" : "shadow-sm"}>
      <CardHeader className="grid-cols-[1fr_auto] items-center">
        <CardTitle className={featured ? "text-primary-foreground/85" : "text-muted-foreground"}>
          {title}
        </CardTitle>
        <CardAction>
          <span className={`grid size-10 place-items-center rounded-xl ${featured ? "bg-white/15" : "bg-accent text-accent-foreground"}`}>
            <Icon aria-hidden="true" className="size-5" />
          </span>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="font-sans text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
          {value}
        </p>
        <div className="flex items-center justify-between gap-2">
          <CardDescription className={featured ? "text-primary-foreground/75" : "text-muted-foreground"}>
            {description}
          </CardDescription>
          {onClick && (
            <Button
              type="button"
              variant={featured ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={onClick}
              aria-label={`View ${title}`}
            >
              <ArrowUpRight aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
