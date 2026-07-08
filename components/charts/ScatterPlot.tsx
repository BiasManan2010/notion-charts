"use client";

import {
  ScatterChart as RechartsScatterChart,
  Scatter,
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

interface ScatterPlotProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  seriesLabels?: string[];
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  showLegend?: boolean;
  legendPosition?: "top" | "bottom" | "right";
}

export default function ScatterPlot({
  data,
  xAxisLabel,
  yAxisLabel,
  seriesLabels,
  theme = "dark",
  colorPalette = "notion",
  customColors,
  showLegend = true,
  legendPosition = "bottom",
}: ScatterPlotProps) {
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
      <RechartsScatterChart
        margin={{
          top: 20,
          right: 20,
          bottom: showLegend && legendPosition === "bottom" ? 30 : 20,
          left: 10,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={axisColor} />
        <XAxis
          type="number"
          dataKey="x"
          name={xAxisLabel || "X"}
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
          type="number"
          dataKey="y"
          name={yAxisLabel || "Y"}
          tick={{ fontSize: 12, fill: textColor }}
          stroke={axisColor}
          label={
            yAxisLabel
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
          cursor={{ strokeDasharray: "3 3" }}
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
            <Scatter
              key={`series_${index}`}
              name={label}
              data={data.filter((d: ChartDataPoint | Record<string, string | number>) => "series" in d && d.series === label)}
              fill={colors[index % colors.length]}
            />
          ))
        ) : (
          <Scatter
            name={yAxisLabel || "Data"}
            data={data}
            fill={colors[0]}
          />
        )}
      </RechartsScatterChart>
    </ResponsiveContainer>
  );
}
