/**
 * Unipro Fasteners Pvt. Ltd. — Design System Tokens
 * Source of truth: docs/BRAND_GUIDELINES.md & docs/DESIGN_SYSTEM.md
 */

export const BRAND_COLOURS = {
  bgCanvas: "#F5F3EE",
  textPrimary: "#242522",
  accentPrimary: "#E87532",
  secondaryGrey: "#A8AAA5",
  surfaceWhite: "#FFFFFF",
} as const;

export const EXTENDED_COLOURS = {
  surfaceSubtle: "#ECE9E2",
  surfaceElevated: "#FFFFFF",
  surfaceDark: "#242522",
  surfaceDarkElevated: "#2F302C",
  borderHairline: "#D8D7D2",
  borderStrong: "#A8AAA5",
  borderDark: "#3C3E39",
  textSecondary: "#575953",
  textMuted: "#6E706A",
  textOnDark: "#F5F3EE",
  accentHover: "#D46322",
  accentTextAccessible: "#B84E12",
  accentTextOnDark: "#F49357",
  accentTint: "#FDF2EB",
} as const;

export const SEMANTIC_COLOURS = {
  success: "#2D6A4F",
  successBg: "#EBF5F0",
  warning: "#9C6214",
  warningBg: "#FBF4E8",
  error: "#B42318",
  errorBg: "#FEF3F2",
  info: "#334E68",
  infoBg: "#EEF3F7",
} as const;

export const SPACING_8PX = {
  "0.5": "4px",
  "1": "8px",
  "2": "16px",
  "3": "24px",
  "4": "32px",
  "6": "48px",
  "8": "64px",
  "12": "96px",
  "15": "120px",
} as const;

export const BREAKPOINTS = {
  mobile: 320,
  tablet: 768,
  laptop: 1024,
  desktop: 1280,
  wide: 1440,
} as const;

export const LAYOUT = {
  maxContainerWidth: "1360px",
  headerHeightDesktop: "72px",
  headerHeightMobile: "64px",
  radiusSm: "2px",
  radiusMd: "4px",
} as const;

export const TYPOGRAPHY = {
  fontHeading: "var(--font-manrope)",
  fontBody: "var(--font-inter)",
} as const;
