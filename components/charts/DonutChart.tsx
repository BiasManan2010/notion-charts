"use client";

import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import { getChartColors, getTooltipStyle, getTextColor } from "@/lib/chart-colors";

interface DonutChartProps {
  data: ChartDataPoint[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  theme?: "dark" | "light" | "auto";
  colorPalette?: "notion" | "custom";
  customColors?: string[];
  showDataLabels?: boolean;
  percentageMode?: boolean;
}

const RADIAN = Math.PI / 180;

interface LabelProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  outerRadius?: number;
  percent?: number;
  name?: string;
  textColor?: string;
  showDataLabels?: boolean;
  percentageMode?: boolean;
  value?: number;
}

function renderCustomLabel(props: LabelProps) {
  const {
    cx = 0,
    cy = 0,
    midAngle = 0,
    outerRadius = 0,
    percent = 0,
    name = "",
    textColor = "#FFF",
    showDataLabels = true,
    percentageMode = false,
    value = 0,
  } = props;

  if (!showDataLabels) return null;

  const radius = outerRadius + 20;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  const displayValue = percentageMode ? `${(percent * 100).toFixed(1)}%` : value;

  return (
    <text
      x={x}
      y={y}
      fill={textColor}
      textAnchor={x > cx ? "start" : "end"}
      dominantBaseline="central"
      fontSize={12}
    >
      {`${name} (${displayValue})`}
    </text>
  );
}

interface LabelLineProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  outerRadius?: number;
  stroke?: string;
}

function renderLabelLine(props: LabelLineProps) {
  const { cx = 0, cy = 0, midAngle = 0, outerRadius = 0, stroke = "rgba(255,255,255,0.3)" } = props;

  const radius = outerRadius + 10;
  const x1 = cx + outerRadius * Math.cos(-midAngle * RADIAN);
  const y1 = cy + outerRadius * Math.sin(-midAngle * RADIAN);
  const x2 = cx + radius * Math.cos(-midAngle * RADIAN);
  const y2 = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={stroke}
      strokeWidth={1}
    />
  );
}

export default function DonutChart({
  data,
  theme = "dark",
  colorPalette = "notion",
  customColors,
  showDataLabels = false,
  percentageMode = false,
}: DonutChartProps) {
  if (data.length === 0) {
    return null;
  }

  const colors = getChartColors(theme, colorPalette, customColors);
  const tooltipStyle = getTooltipStyle(theme);
  const textColor = getTextColor(theme);
  const lineColor = theme === "light" ? "rgba(55, 53, 47, 0.3)" : "rgba(255, 255, 255, 0.3)";
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie
            data={data as unknown as Array<Record<string, unknown>>}
            cx="50%"
            cy="50%"
            labelLine={showDataLabels ? (props) => renderLabelLine({ ...props, stroke: lineColor }) : false}
            label={
              showDataLabels
                ? (props) =>
                    renderCustomLabel({
                      ...props,
                      textColor,
                      showDataLabels,
                      percentageMode,
                    })
                : false
            }
            outerRadius={80}
            innerRadius={50} // Donut hole
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={colors[index % colors.length]}
                stroke={theme === "light" ? "#fff" : "#191919"}
                strokeWidth={1}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle.contentStyle}
            labelStyle={tooltipStyle.labelStyle}
            itemStyle={tooltipStyle.itemStyle}
            formatter={(value: number, name: string, props: { payload?: { percent?: number } }) => {
              if (percentageMode) {
                const percent = props.payload?.percent || 0;
                return [`${(percent * 100).toFixed(1)}%`, name];
              }
              return [value, name];
            }}
          />
        </RechartsPieChart>
      </ResponsiveContainer>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            color: textColor,
            fontSize: "20px",
            fontWeight: "bold",
          }}
        >
          {total}
        </div>
      </div>
    </div>
  );
}
