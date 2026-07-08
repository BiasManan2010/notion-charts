"use client";

import { Box, Tooltip as MuiTooltip } from "@mui/material";
import CalendarHeatmapLib from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import { getChartColors, getTextColor } from "@/lib/chart-colors";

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
  if (data.length === 0) {
    return null;
  }

  const textColor = getTextColor(theme);
  const colors = getChartColors(theme, colorPalette, customColors);
  const baseColor = colors[0]; // We use the first color for the heatmap

  // Transform data for react-calendar-heatmap
  // expects: { date: '2026-01-01', count: 12 }
  let maxCount = 0;
  const heatmapValues = data.map((d: any) => {
    // Assuming d.name is an ISO date string (YYYY-MM-DD)
    const count = typeof d.value === "number" ? d.value : Number(d.series_0) || 0;
    if (count > maxCount) maxCount = count;
    return {
      date: d.name,
      count: count,
    };
  });

  // Calculate start and end dates
  // If no data, use current year
  let startDate = new Date();
  let endDate = new Date();

  if (heatmapValues.length > 0) {
    // Sort to find min and max dates
    const sorted = [...heatmapValues].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    startDate = new Date(sorted[0].date);
    endDate = new Date(sorted[sorted.length - 1].date);
    
    // Default to a full year view ending at the last data point if the range is small
    const oneYearAgo = new Date(endDate);
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    if (startDate > oneYearAgo) {
      startDate = oneYearAgo;
    }
  }

  // Custom styling block for the react-calendar-heatmap using CSS variables
  // The library uses classes like .color-scale-1, .color-scale-2, etc.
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
        /* Create dynamic color scales based on the baseColor */
        /* This is a simple opacity scale */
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
          // Scale from 1 to 5
          const scale = Math.ceil((value.count / maxCount) * 5);
          return `color-scale-${Math.min(5, Math.max(1, scale))}`;
        }}
        tooltipDataAttrs={(value: any) => {
          return {
            "data-tip": value && value.date ? `${value.date}: ${value.count}` : "No data",
          } as any;
        }}
        titleForValue={(value) => {
          return value && value.date ? `${value.date}: ${value.count}` : "No data";
        }}
        showWeekdayLabels={true}
      />
    </Box>
  );
}
