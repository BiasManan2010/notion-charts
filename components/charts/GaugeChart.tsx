"use client";

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import { getChartColors, getTextColor } from "@/lib/chart-colors";

interface GaugeChartProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  targetValue?: number;
}

export default function GaugeChart({
  data,
  theme = "dark",
  colorPalette = "notion",
  customColors,
  targetValue = 100, // Default to 100 if not provided
}: GaugeChartProps) {
  if (data.length === 0) {
    return null;
  }

  const textColor = getTextColor(theme);
  const colors = getChartColors(theme, colorPalette, customColors);
  const trackColor = theme === "light" ? "rgba(55, 53, 47, 0.08)" : "rgba(255, 255, 255, 0.08)";

  let value = 0;
  if ("value" in data[0]) {
    value = (data as ChartDataPoint[]).reduce((sum, item) => sum + item.value, 0);
  } else {
    value = (data as Record<string, number>[]).reduce(
      (sum, item) => sum + (Number(item.series_0) || 0),
      0
    );
  }

  // Ensure value doesn't exceed target for the gauge visual
  const safeTarget = targetValue > 0 ? targetValue : 100;
  const percentage = Math.min(100, Math.max(0, (value / safeTarget) * 100));
  const remainder = 100 - percentage;

  const gaugeData = [
    { name: "Value", value: percentage },
    { name: "Remainder", value: remainder },
  ];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <ResponsiveContainer width="100%" height="80%">
        <RechartsPieChart>
          <Pie
            data={gaugeData}
            cx="50%"
            cy="70%" // Push it down since it's a semi-circle
            startAngle={180}
            endAngle={0}
            innerRadius="70%"
            outerRadius="100%"
            dataKey="value"
            stroke="none"
          >
            <Cell fill={colors[0]} />
            <Cell fill={trackColor} />
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>
      <div
        style={{
          position: "absolute",
          top: "60%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div style={{ color: colors[0], fontSize: "28px", fontWeight: "bold", lineHeight: 1 }}>
          {percentage.toFixed(0)}%
        </div>
        <div style={{ color: textColor, opacity: 0.7, fontSize: "12px", marginTop: "4px" }}>
          {value.toLocaleString()} / {safeTarget.toLocaleString()}
        </div>
      </div>
    </div>
  );
}
