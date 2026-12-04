"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export type WeightChartPoint = { date: string; weight: number };

const chartConfig = {
  weight: { label: "Weight", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function WeightChart({
  data,
  large = false,
}: {
  data: WeightChartPoint[];
  large?: boolean;
}) {
  return (
    <ChartContainer
      config={chartConfig}
      role="application"
      aria-label="Weight measurements over time"
      className={large ? "h-[300px] w-full" : "h-[220px] w-full"}
    >
      <AreaChart
        accessibilityLayer
        data={data}
        margin={{ left: 4, right: 8, top: 12, bottom: 0 }}
      >
        <defs>
          <linearGradient id="fittrack-weight-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-weight)" stopOpacity={0.22} />
            <stop offset="95%" stopColor="var(--color-weight)" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="3 3" />
        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={24}
        />
        <YAxis
          width={38}
          tickLine={false}
          axisLine={false}
          tickMargin={6}
          domain={["dataMin - 2", "dataMax + 2"]}
        />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <Area
          dataKey="weight"
          type="monotone"
          stroke="var(--color-weight)"
          strokeWidth={2.5}
          fill="url(#fittrack-weight-fill)"
          activeDot={{ r: 5, fill: "var(--color-weight)", stroke: "var(--card)", strokeWidth: 2 }}
        />
      </AreaChart>
    </ChartContainer>
  );
}
