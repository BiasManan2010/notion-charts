"use client";

import {
  CircularProgress,
  Alert,
  Stack,
  Box,
  IconButton,
  Tooltip,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { fetcher, UnauthorizedError } from "@/utils/fetcher";
import { configToUrlParams } from "@/utils/config-params";
import type { ChartConfig as ChartConfigType } from "@/types/notion";
import type { ChartDataPoint } from "@/lib/notion/chart-processor";

// Import all chart types
import LineChart from "./charts/LineChart";
import BarChart from "./charts/BarChart";
import HorizontalBarChart from "./charts/HorizontalBarChart";
import AreaChart from "./charts/AreaChart";
import PieChart from "./charts/PieChart";
import DonutChart from "./charts/DonutChart";
import StackedBarChart from "./charts/StackedBarChart";
import ScatterPlot from "./charts/ScatterPlot";
import RadarChart from "./charts/RadarChart";
import KPITile from "./charts/KPITile";
import GaugeChart from "./charts/GaugeChart";
import CalendarHeatmap from "./charts/CalendarHeatmap";
import DataTable from "./charts/DataTable";

interface ChartDataResponse {
  data: Record<string, string | number>[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  seriesLabels?: string[];
  fieldType?: string;
  totalPages?: number;
}

interface ChartDisplayProps {
  config: ChartConfigType;
  onAuthError?: () => void;
  showConfigButton?: boolean;
}

export default function ChartDisplay({
  config,
  onAuthError,
  showConfigButton = false,
}: ChartDisplayProps) {
  const handleOpenConfig = () => {
    const params = configToUrlParams(config);
    const configUrl = `/config?${params.toString()}`;
    window.open(configUrl, "_blank");
  };

  const queryParams = new URLSearchParams({
    database_id: config.databaseId,
    x_axis_field_id: config.xAxisFieldId,
    aggregation: config.aggregation,
    sort_order: config.sortOrder || "asc",
    accumulate: config.accumulate ? "true" : "false",
    filters: encodeURIComponent(JSON.stringify(config.filters || [])),
  });

  if (config.yAxisFieldId) {
    queryParams.set("y_axis_field_id", config.yAxisFieldId);
  }

  if (config.series && config.series.length > 0) {
    queryParams.set(
      "series",
      encodeURIComponent(JSON.stringify(config.series))
    );
  }

  // Add new query params
  if (config.dateBucket) queryParams.set("date_bucket", config.dateBucket);
  if (config.topN) queryParams.set("top_n", config.topN.toString());
  if (config.topNGroupRest) queryParams.set("top_n_group_rest", "true");
  if (config.stackBy) queryParams.set("stack_by", config.stackBy);
  if (config.sortBy) queryParams.set("sort_by", config.sortBy);
  if (config.multiSelectMode) queryParams.set("multi_select_mode", config.multiSelectMode);
  if (config.relationMode) queryParams.set("relation_mode", config.relationMode);

  const {
    data: chartData,
    isLoading,
    error,
    mutate,
  } = useSWR<ChartDataResponse>(
    `/api/chart-data?${queryParams.toString()}`,
    fetcher
  );

  const [reloading, setReloading] = useState(false);
  const handleReload = () => {
    setReloading(true);
    mutate(undefined).then(() => setReloading(false));
  };

  useEffect(() => {
    if (error instanceof UnauthorizedError && onAuthError) {
      onAuthError();
    }
  }, [error, onAuthError]);

  if (isLoading) {
    return (
      <Box sx={{ width: "100%", height: "100%", p: 4, display: "flex", flexDirection: "column", gap: 2 }}>
        <Box className="skeleton-pulse" sx={{ height: "10%", width: "40%", bgcolor: "rgba(150, 150, 150, 0.2)", borderRadius: 1 }} />
        <Box sx={{ display: "flex", gap: 2, height: "80%", width: "100%", alignItems: "flex-end" }}>
          <Box className="skeleton-pulse" sx={{ flex: 1, height: "40%", bgcolor: "rgba(150, 150, 150, 0.2)", borderRadius: "4px 4px 0 0" }} />
          <Box className="skeleton-pulse" sx={{ flex: 1, height: "70%", bgcolor: "rgba(150, 150, 150, 0.2)", borderRadius: "4px 4px 0 0" }} />
          <Box className="skeleton-pulse" sx={{ flex: 1, height: "50%", bgcolor: "rgba(150, 150, 150, 0.2)", borderRadius: "4px 4px 0 0" }} />
          <Box className="skeleton-pulse" sx={{ flex: 1, height: "90%", bgcolor: "rgba(150, 150, 150, 0.2)", borderRadius: "4px 4px 0 0" }} />
          <Box className="skeleton-pulse" sx={{ flex: 1, height: "60%", bgcolor: "rgba(150, 150, 150, 0.2)", borderRadius: "4px 4px 0 0" }} />
        </Box>
      </Box>
    );
  }

  if (error) {
    if (error instanceof UnauthorizedError) {
      return null;
    }
    return (
      <Stack
        direction="row"
        justifyContent="center"
        alignItems="center"
        flex={1}
        p={2}
      >
        <Alert severity="error">
          {error instanceof Error ? error.message : String(error)}
        </Alert>
      </Stack>
    );
  }

  const commonProps = {
    data: chartData?.data || [],
    xAxisLabel: chartData?.xAxisLabel,
    yAxisLabel: chartData?.yAxisLabel,
    seriesLabels: chartData?.seriesLabels,
    theme: config.theme || "dark",
    colorPalette: config.colorPalette || "notion",
    customColors: config.customColors,
    showLegend: config.showLegend !== false,
    legendPosition: config.legendPosition || "bottom",
    showDataLabels: config.showDataLabels || false,
    percentageMode: config.percentageMode || false,
  };

  const renderChart = () => {
    switch (config.chartType) {
      case "bar":
        return <BarChart {...commonProps} />;
      case "horizontal_bar":
        return <HorizontalBarChart {...commonProps} />;
      case "area":
        return <AreaChart {...commonProps} />;
      case "pie":
        return <PieChart {...commonProps} data={chartData?.data as unknown as ChartDataPoint[] || []} />;
      case "donut":
        return <DonutChart {...commonProps} data={chartData?.data as unknown as ChartDataPoint[] || []} />;
      case "stacked_bar":
        return <StackedBarChart {...commonProps} stackOffset="none" />;
      case "scatter":
        return <ScatterPlot {...commonProps} />;
      case "radar":
        return <RadarChart {...commonProps} />;
      case "kpi":
        return (
          <KPITile
            {...commonProps}
            chartTitle={config.chartTitle}
            chartSubtitle={config.chartSubtitle}
            targetValue={config.targetValue}
          />
        );
      case "gauge":
        return <GaugeChart {...commonProps} targetValue={config.targetValue} />;
      case "calendar_heatmap":
        return <CalendarHeatmap {...commonProps} />;
      case "table":
        return <DataTable {...commonProps} />;
      case "line":
      default:
        return <LineChart {...commonProps} />;
    }
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {showConfigButton && (
        <Box
          sx={{
            position: "absolute",
            top: 4,
            left: 4,
            zIndex: 10,
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
          }}
        >
          <IconButtonWithTooltip
            tooltip="Open configuration"
            onClick={handleOpenConfig}
          >
            <SettingsIcon fontSize="small" />
          </IconButtonWithTooltip>
          <IconButtonWithTooltip
            tooltip="Reload chart"
            onClick={handleReload}
            disabled={reloading}
          >
            {reloading ? (
              <CircularProgress size={16} />
            ) : (
              <RefreshIcon fontSize="small" />
            )}
          </IconButtonWithTooltip>
        </Box>
      )}
      <Stack
        direction="column"
        flex={1}
        minHeight={0}
        width="100%"
        height="100%"
      >
        {!chartData || chartData.data.length === 0 ? (
          <Stack
            direction="row"
            justifyContent="center"
            alignItems="center"
            flex={1}
          >
            <Alert severity="info" sx={{ bgcolor: config.theme === "light" ? "rgba(55,53,47,0.05)" : "rgba(255,255,255,0.05)", color: "inherit", border: "1px solid rgba(150,150,150,0.2)" }}>
              No data available for this chart configuration.
            </Alert>
          </Stack>
        ) : (
          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: "100%",
              flex: 1,
            }}
          >
            {renderChart()}
          </Box>
        )}
      </Stack>
    </Box>
  );
}

function IconButtonWithTooltip({
  tooltip,
  children,
  ...props
}: {
  tooltip: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Tooltip title={tooltip}>
      <IconButton
        {...props}
        size="small"
        sx={{
          "&:hover": {
            backgroundColor: "action.hover",
          },
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}
