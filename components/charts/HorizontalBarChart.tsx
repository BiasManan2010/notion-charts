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
  LabelList,
} from "recharts";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import {
  getChartColors,
  getAxisColor,
  getTextColor,
  getTooltipStyle,
} from "@/lib/chart-colors";

interface HorizontalBarChartProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  seriesLabels?: string[];
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  showLegend?: boolean;
  legendPosition?: "top" | "bottom" | "right";
  showDataLabels?: boolean;
}

export default function HorizontalBarChart({
  data,
  xAxisLabel,
  yAxisLabel,
  seriesLabels,
  theme = "dark",
  colorPalette = "notion",
  customColors,
  showLegend = true,
  legendPosition = "bottom",
  showDataLabels = false,
}: HorizontalBarChartProps) {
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
        layout="vertical"
        margin={{
          top: 20,
          right: 30,
          left: 30, // more left margin for long labels
          bottom: showLegend && legendPosition === "bottom" ? 30 : 20,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={axisColor} />
        <XAxis
          type="number"
          tick={{ fontSize: 12, fill: textColor }}
          stroke={axisColor}
          label={
            !isMultiSeries && yAxisLabel
              ? {
                  value: yAxisLabel,
                  position: "insideBottom",
                  offset: -10,
                  style: { fontSize: 12, fill: textColor },
                }
              : undefined
          }
        />
        <YAxis
          dataKey="name"
          type="category"
          tick={{ fontSize: 12, fill: textColor }}
          stroke={axisColor}
          label={
            xAxisLabel
              ? {
                  value: xAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                  offset: -20,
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
              radius={[0, 4, 4, 0]}
            >
              {showDataLabels && (
                <LabelList
                  dataKey={`series_${index}`}
                  position="right"
                  fill={textColor}
                  fontSize={12}
                />
              )}
            </Bar>
          ))
        ) : (
          <Bar
            dataKey="value"
            fill={colors[0]}
            radius={[0, 4, 4, 0]}
          >
            {showDataLabels && (
              <LabelList dataKey="value" position="right" fill={textColor} fontSize={12} />
            )}
          </Bar>
        )}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
