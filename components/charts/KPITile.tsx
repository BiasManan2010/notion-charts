"use client";

import { Box, Typography } from "@mui/material";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import { getTextColor, getChartColors } from "@/lib/chart-colors";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import RemoveIcon from "@mui/icons-material/Remove";

interface KPITileProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  theme?: "dark" | "light" | "auto";
  chartTitle?: string;
  chartSubtitle?: string;
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  targetValue?: number; // Optional target to compare against
}

export default function KPITile({
  data,
  theme = "dark",
  chartTitle,
  chartSubtitle,
  colorPalette = "notion",
  customColors,
  targetValue,
}: KPITileProps) {
  if (data.length === 0) {
    return null;
  }

  const textColor = getTextColor(theme);
  const colors = getChartColors(theme, colorPalette, customColors);

  // Determine the KPI value (sum of all values if it's aggregated, or just the first value)
  let value = 0;
  if ("value" in data[0]) {
    value = (data as ChartDataPoint[]).reduce((sum, item) => sum + item.value, 0);
  } else {
    // Multi-series or custom data, just sum up series_0
    value = (data as Record<string, number>[]).reduce(
      (sum, item) => sum + (Number(item.series_0) || 0),
      0
    );
  }

  const hasComparison = targetValue !== undefined;
  let trend = "flat";
  let percentChange = 0;

  if (hasComparison && targetValue > 0) {
    const diff = value - targetValue;
    percentChange = (diff / targetValue) * 100;
    if (diff > 0) trend = "up";
    else if (diff < 0) trend = "down";
  }

  const trendColor = trend === "up" ? "#4CAF50" : trend === "down" ? "#F44336" : textColor;

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
        textAlign: "center",
      }}
    >
      {chartTitle && (
        <Typography variant="h6" sx={{ color: textColor, mb: 1, fontWeight: 600 }}>
          {chartTitle}
        </Typography>
      )}
      <Typography
        variant="h2"
        sx={{
          color: colors[0],
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {value.toLocaleString()}
      </Typography>
      
      {hasComparison && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 1, color: trendColor }}>
          {trend === "up" ? (
            <ArrowUpwardIcon fontSize="small" />
          ) : trend === "down" ? (
            <ArrowDownwardIcon fontSize="small" />
          ) : (
            <RemoveIcon fontSize="small" />
          )}
          <Typography variant="body2" sx={{ fontWeight: 500, color: trendColor }}>
            {Math.abs(percentChange).toFixed(1)}% vs target
          </Typography>
        </Box>
      )}

      {chartSubtitle && (
        <Typography variant="body2" sx={{ color: textColor, opacity: 0.7, mt: 1 }}>
          {chartSubtitle}
        </Typography>
      )}
    </Box>
  );
}
