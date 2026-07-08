"use client";

import {
  Radar,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import {
  getChartColors,
  getTextColor,
  getTooltipStyle,
} from "@/lib/chart-colors";

interface RadarChartProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  seriesLabels?: string[];
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  showLegend?: boolean;
  legendPosition?: "top" | "bottom" | "right";
}

export default function RadarChart({
  data,
  seriesLabels,
  theme = "dark",
  colorPalette = "notion",
  customColors,
  showLegend = true,
  legendPosition = "bottom",
}: RadarChartProps) {
  if (data.length === 0) {
    return null;
  }

  const isMultiSeries = seriesLabels && seriesLabels.length > 0;
  const colors = getChartColors(theme, colorPalette, customColors);
  const textColor = getTextColor(theme);
  const tooltipStyle = getTooltipStyle(theme);
  const gridColor = theme === "light" ? "rgba(55, 53, 47, 0.16)" : "rgba(255, 255, 255, 0.16)";

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsRadarChart
        cx="50%"
        cy="50%"
        outerRadius="80%"
        data={data}
        margin={{
          top: 10,
          right: 10,
          left: 10,
          bottom: showLegend && legendPosition === "bottom" ? 30 : 10,
        }}
      >
        <PolarGrid stroke={gridColor} />
        <PolarAngleAxis
          dataKey="name"
          tick={{ fill: textColor, fontSize: 12 }}
        />
        <PolarRadiusAxis tick={{ fill: textColor, fontSize: 10 }} />
        <Tooltip
          contentStyle={tooltipStyle.contentStyle}
          labelStyle={tooltipStyle.labelStyle}
          itemStyle={tooltipStyle.itemStyle}
        />
        {showLegend && isMultiSeries && (
          <Legend
            verticalAlign={legendPosition === "right" ? "middle" : legendPosition}
            align={legendPosition === "right" ? "right" : "center"}
            layout={legendPosition === "right" ? "vertical" : "horizontal"}
            wrapperStyle={{
              fontSize: "12px",
              color: textColor,
            }}
          />
        )}
        {isMultiSeries ? (
          seriesLabels.map((label, index) => (
            <Radar
              key={`series_${index}`}
              name={label}
              dataKey={`series_${index}`}
              stroke={colors[index % colors.length]}
              fill={colors[index % colors.length]}
              fillOpacity={0.6}
            />
          ))
        ) : (
          <Radar
            name="Data"
            dataKey="value"
            stroke={colors[0]}
            fill={colors[0]}
            fillOpacity={0.6}
          />
        )}
      </RechartsRadarChart>
    </ResponsiveContainer>
  );
}
