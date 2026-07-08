"use client";

import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import {
  getChartColors,
  getAxisColor,
  getTextColor,
  getTooltipStyle,
} from "@/lib/chart-colors";

interface StackedBarChartProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  seriesLabels?: string[];
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  showLegend?: boolean;
  legendPosition?: "top" | "bottom" | "right";
  stackOffset?: "none" | "expand"; // "expand" for 100% stacked
}

export default function StackedBarChart({
  data,
  xAxisLabel,
  yAxisLabel,
  seriesLabels,
  theme = "dark",
  colorPalette = "notion",
  customColors,
  showLegend = true,
  legendPosition = "bottom",
  stackOffset = "none",
}: StackedBarChartProps) {
  if (data.length === 0) {
    return null;
  }

  const isMultiSeries = seriesLabels && seriesLabels.length > 0;
  const colors = getChartColors(theme, colorPalette, customColors);
  const axisColor = getAxisColor(theme);
  const textColor = getTextColor(theme);
  const tooltipStyle = getTooltipStyle(theme);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RechartsBarChart
        data={data}
        stackOffset={stackOffset}
        margin={{
          top: 20,
          right: 20,
          left: 10,
          bottom: showLegend && legendPosition === "bottom" ? 30 : 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={axisColor} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 12, fill: textColor }}
          stroke={axisColor}
          label={
            xAxisLabel
              ? {
                  value: xAxisLabel,
                  position: "insideBottom",
                  offset: -10,
                  style: { fontSize: 12, fill: textColor },
                }
              : undefined
          }
        />
        <YAxis
          tickFormatter={stackOffset === "expand" ? (tick) => `${(tick * 100).toFixed(0)}%` : undefined}
          tick={{ fontSize: 12, fill: textColor }}
          stroke={axisColor}
          label={
            !isMultiSeries && yAxisLabel
              ? {
                  value: yAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 12, fill: textColor },
                }
              : undefined
          }
        />
        <Tooltip
          contentStyle={tooltipStyle.contentStyle}
          labelStyle={tooltipStyle.labelStyle}
          itemStyle={tooltipStyle.itemStyle}
          cursor={{ fill: theme === "light" ? "rgba(55, 53, 47, 0.08)" : "rgba(255, 255, 255, 0.08)" }}
          formatter={stackOffset === "expand" ? (value: number) => `${(value * 100).toFixed(1)}%` : undefined}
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
            <Bar
              key={`series_${index}`}
              dataKey={`series_${index}`}
              name={label}
              fill={colors[index % colors.length]}
              stackId="a"
            />
          ))
        ) : (
          <Bar
            dataKey="value"
            fill={colors[0]}
            stackId="a"
          />
        )}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
