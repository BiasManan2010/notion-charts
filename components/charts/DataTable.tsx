"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";
import { getTextColor, getAxisColor } from "@/lib/chart-colors";

interface DataTableProps {
  data: ChartDataPoint[] | Record<string, string | number>[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  seriesLabels?: string[];
  theme?: "dark" | "light" | "auto";
}

export default function DataTable({
  data,
  xAxisLabel,
  yAxisLabel,
  seriesLabels,
  theme = "dark",
}: DataTableProps) {
  if (data.length === 0) {
    return null;
  }

  const isMultiSeries = seriesLabels && seriesLabels.length > 0;
  const textColor = getTextColor(theme);
  const axisColor = getAxisColor(theme);
  const bgColor = theme === "light" ? "#FFFFFF" : "#191919";
  const headerBgColor = theme === "light" ? "#F7F7F5" : "#2F2F2F";
  const rowHoverColor = theme === "light" ? "rgba(55, 53, 47, 0.08)" : "rgba(255, 255, 255, 0.05)";

  return (
    <TableContainer component={Paper} sx={{ width: "100%", height: "100%", bgcolor: bgColor, borderRadius: 1, boxShadow: "none", border: `1px solid ${axisColor}` }}>
      <Table stickyHeader size="small" aria-label="data table">
        <TableHead>
          <TableRow>
            <TableCell sx={{ bgcolor: headerBgColor, color: textColor, borderBottom: `1px solid ${axisColor}`, fontWeight: 600 }}>
              {xAxisLabel || "Name"}
            </TableCell>
            {isMultiSeries ? (
              seriesLabels.map((label, i) => (
                <TableCell key={i} align="right" sx={{ bgcolor: headerBgColor, color: textColor, borderBottom: `1px solid ${axisColor}`, fontWeight: 600 }}>
                  {label}
                </TableCell>
              ))
            ) : (
              <TableCell align="right" sx={{ bgcolor: headerBgColor, color: textColor, borderBottom: `1px solid ${axisColor}`, fontWeight: 600 }}>
                {yAxisLabel || "Value"}
              </TableCell>
            )}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row: ChartDataPoint | Record<string, string | number>, i) => (
            <TableRow
              key={i}
              sx={{
                "&:last-child td, &:last-child th": { border: 0 },
                "&:hover": { bgcolor: rowHoverColor },
                transition: "background-color 0.2s",
              }}
            >
              <TableCell component="th" scope="row" sx={{ color: textColor, borderBottom: `1px solid ${axisColor}` }}>
                {String("name" in row ? row.name : "")}
              </TableCell>
              {isMultiSeries ? (
                seriesLabels.map((_, seriesIdx) => (
                  <TableCell key={seriesIdx} align="right" sx={{ color: textColor, borderBottom: `1px solid ${axisColor}` }}>
                    {("series_" + seriesIdx in row) && (row as Record<string, string | number>)[`series_${seriesIdx}`] !== undefined ? ((row as Record<string, string | number>)[`series_${seriesIdx}`]).toLocaleString() : "-"}
                  </TableCell>
                ))
              ) : (
                <TableCell align="right" sx={{ color: textColor, borderBottom: `1px solid ${axisColor}` }}>
                  {"value" in row && row.value !== undefined ? row.value.toLocaleString() : "-"}
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
