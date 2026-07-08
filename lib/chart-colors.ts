export type NotionColor =
  | "default"
  | "gray"
  | "brown"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "red";

export const NOTION_COLORS_DARK = {
  default: "rgba(255, 255, 255, 0.65)",
  gray: "rgba(155, 154, 151, 1)",
  brown: "rgba(186, 133, 110, 1)",
  orange: "rgba(217, 115, 13, 1)",
  yellow: "rgba(203, 145, 47, 1)",
  green: "rgba(68, 131, 97, 1)",
  blue: "rgba(35, 131, 226, 1)",
  purple: "rgba(105, 64, 165, 1)",
  pink: "rgba(224, 62, 140, 1)",
  red: "rgba(212, 76, 71, 1)",
};

export const NOTION_COLORS_LIGHT = {
  default: "rgba(55, 53, 47, 0.65)",
  gray: "rgba(120, 119, 116, 1)",
  brown: "rgba(159, 107, 83, 1)",
  orange: "rgba(217, 115, 13, 1)",
  yellow: "rgba(203, 145, 47, 1)",
  green: "rgba(68, 131, 97, 1)",
  blue: "rgba(35, 131, 226, 1)",
  purple: "rgba(105, 64, 165, 1)",
  pink: "rgba(173, 26, 114, 1)",
  red: "rgba(224, 62, 62, 1)",
};

// Default chart sequence colors derived from Notion palette
export const CHART_SEQUENCE_DARK = [
  NOTION_COLORS_DARK.blue,
  NOTION_COLORS_DARK.green,
  NOTION_COLORS_DARK.orange,
  NOTION_COLORS_DARK.purple,
  NOTION_COLORS_DARK.yellow,
  NOTION_COLORS_DARK.pink,
  NOTION_COLORS_DARK.red,
  NOTION_COLORS_DARK.brown,
];

export const CHART_SEQUENCE_LIGHT = [
  NOTION_COLORS_LIGHT.blue,
  NOTION_COLORS_LIGHT.green,
  NOTION_COLORS_LIGHT.orange,
  NOTION_COLORS_LIGHT.purple,
  NOTION_COLORS_LIGHT.yellow,
  NOTION_COLORS_LIGHT.pink,
  NOTION_COLORS_LIGHT.red,
  NOTION_COLORS_LIGHT.brown,
];

export function getChartColors(
  theme: "dark" | "light" | "auto" = "dark",
  palette: "notion" | "custom" = "notion",
  customColors?: string[]
): string[] {
  if (palette === "custom" && customColors && customColors.length > 0) {
    return customColors;
  }
  
  // Right now defaulting to dark, we can use system preference in UI
  return theme === "light" ? CHART_SEQUENCE_LIGHT : CHART_SEQUENCE_DARK;
}

export function getAxisColor(theme: "dark" | "light" | "auto" = "dark"): string {
  return theme === "light"
    ? "rgba(55, 53, 47, 0.16)" // Notion light mode divider
    : "rgba(255, 255, 255, 0.09)"; // Notion dark mode divider
}

export function getTextColor(theme: "dark" | "light" | "auto" = "dark"): string {
  return theme === "light"
    ? "rgba(55, 53, 47, 0.65)"
    : "rgba(255, 255, 255, 0.65)";
}

export function getTooltipStyle(theme: "dark" | "light" | "auto" = "dark") {
  if (theme === "light") {
    return {
      contentStyle: {
        backgroundColor: "#FFFFFF",
        border: "1px solid rgba(55, 53, 47, 0.16)",
        borderRadius: "3px",
        color: "#37352F",
        fontSize: "12px",
        boxShadow: "rgba(15, 15, 15, 0.1) 0px 4px 12px",
      },
      labelStyle: {
        color: "rgba(55, 53, 47, 0.65)",
        marginBottom: "4px",
      },
      itemStyle: {
        color: "#37352F",
      },
    };
  }
  
  return {
    contentStyle: {
      backgroundColor: "#1F1F1F",
      border: "1px solid rgba(255, 255, 255, 0.09)",
      borderRadius: "3px",
      color: "#FFFFFF",
      fontSize: "12px",
      boxShadow: "rgba(15, 15, 15, 0.1) 0px 4px 12px",
    },
    labelStyle: {
      color: "rgba(255, 255, 255, 0.65)",
      marginBottom: "4px",
    },
    itemStyle: {
      color: "#FFFFFF",
    },
  };
}
