"use client";

import { Box } from "@mui/material";
import CalendarHeatmapLib from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import { getChartColors, getTextColor } from "@/lib/chart-colors";
import { useMemo } from "react";

interface CalendarHeatmapProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
}

export default function CalendarHeatmap({
  data,
  theme = "dark",
  colorPalette = "notion",
  customColors,
}: CalendarHeatmapProps) {
  const textColor = getTextColor(theme);
  const colors = getChartColors(theme, colorPalette, customColors);
  const baseColor = colors[0];

  const heatmapValues = useMemo(() => {
    return data.map((d: ChartDataPoint | Record<string, string | number>) => {
      const count =
        "value" in d && typeof d.value === "number"
          ? d.value
          : Number((d as Record<string, string | number>).series_0) || 0;
      return {
        date: String("name" in d ? d.name : ""),
        count,
      };
    });
  }, [data]);

  const maxCount = useMemo(() => {
    return Math.max(...heatmapValues.map(v => v.count), 0);
  }, [heatmapValues]);

  if (data.length === 0) {
    return null;
  }

  // Calculate start and end dates
  let startDate = new Date();
  let endDate = new Date();

  if (heatmapValues.length > 0) {
    const sorted = [...heatmapValues].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    startDate = new Date(sorted[0].date);
    endDate = new Date(sorted[sorted.length - 1].date);

    const oneYearAgo = new Date(endDate);
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    if (startDate > oneYearAgo) {
      startDate = oneYearAgo;
    }
  }

  return (
    <Box sx={{ width: "100%", height: "100%", overflow: "auto", p: 2 }}>
      <style>{`
        .react-calendar-heatmap text {
          fill: ${textColor};
          font-size: 10px;
        }
        .react-calendar-heatmap .color-empty {
          fill: ${theme === "light" ? "#ebedf0" : "#1f1f1f"};
        }
        .react-calendar-heatmap .color-scale-1 { fill: ${baseColor}; opacity: 0.2; }
        .react-calendar-heatmap .color-scale-2 { fill: ${baseColor}; opacity: 0.4; }
        .react-calendar-heatmap .color-scale-3 { fill: ${baseColor}; opacity: 0.6; }
        .react-calendar-heatmap .color-scale-4 { fill: ${baseColor}; opacity: 0.8; }
        .react-calendar-heatmap .color-scale-5 { fill: ${baseColor}; opacity: 1.0; }
      `}</style>

      <CalendarHeatmapLib
        startDate={startDate}
        endDate={endDate}
        values={heatmapValues}
        classForValue={(value) => {
          if (!value || value.count === 0) {
            return "color-empty";
          }
          const scale = Math.ceil((value.count / maxCount) * 5);
          return `color-scale-${Math.min(5, Math.max(1, scale))}`;
        }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        tooltipDataAttrs={(value: any) => {
          return {
            "data-tooltip":
              value && value.date
                ? `${value.date}: ${value.count}`
                : "No data",
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          } as any;
        }}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        titleForValue={(value: any) => {
          return value && value.date
            ? `${value.date}: ${value.count}`
            : "No data";
        }}
        showWeekdayLabels={true}
      />
    </Box>
  );
}
