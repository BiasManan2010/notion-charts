"use client";

import {
  LineChart as RechartsLineChart,
  Line,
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

interface LineChartProps {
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

export default function LineChart({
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
}: LineChartProps) {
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
      <RechartsLineChart
        data={data}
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
            <Line
              key={`series_${index}`}
              type="monotone"
              dataKey={`series_${index}`}
              name={label}
              stroke={colors[index % colors.length]}
              strokeWidth={2}
              dot={false}
            >
              {showDataLabels && (
                <LabelList
                  dataKey={`series_${index}`}
                  position="top"
                  fill={textColor}
                  fontSize={12}
                />
              )}
            </Line>
          ))
        ) : (
          <Line
            type="monotone"
            dataKey="value"
            stroke={colors[0]}
            strokeWidth={2}
            dot={false}
          >
            {showDataLabels && (
              <LabelList dataKey="value" position="top" fill={textColor} fontSize={12} />
            )}
          </Line>
        )}
      </RechartsLineChart>
    </ResponsiveContainer>
  );
}
