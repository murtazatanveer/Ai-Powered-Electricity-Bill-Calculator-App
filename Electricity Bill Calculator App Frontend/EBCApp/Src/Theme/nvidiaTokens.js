import { Platform } from "react-native";

/**
 * NVIDIA Design System Tokens
 * Source of truth: .agents/skills/nvidia-design/SKILL.md
 *
 * Single accent (#76B900), monochrome black/white/gray surfaces,
 * hairline 1px borders, 2px angular geometry, and Inter 400/700
 * (closest open-source optical match to proprietary NVIDIA-EMEA).
 */

export const NVIDIA_PALETTE = {
  // Brand & Accent
  primary: "#76B900",
  onPrimary: "#000000",
  primaryDark: "#5A8D00",
  accentGreenPale: "#BFF230",

  // Surfaces & Hairlines
  canvas: "#FFFFFF",
  surfaceSoft: "#F7F7F7",
  surfaceDark: "#000000",
  surfaceElevated: "#1A1A1A",
  hairline: "#CCCCCC",
  hairlineStrong: "#5E5E5E",

  // Text
  ink: "#000000",
  body: "#1A1A1A",
  mute: "#757575",
  stone: "#898989",
  ash: "#A7A7A7",
  onDark: "#FFFFFF",
  onDarkMute: "rgba(255,255,255,0.7)",

  // Semantic
  error: "#E52020",
  errorDeep: "#650B0B",
  warning: "#DF6500",
  warningBright: "#EF9100",
  successDeep: "#3F8500",
  linkBlue: "#0046A4",

  // Editorial Accents (sparing use)
  accentYellowPale: "#FEEEB2",
  accentPurple: "#952FC6",
  accentPurpleDeep: "#4D1368",
  accentPurplePale: "#F9D4FF",
};

export const SPACING = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  section: 64,
  sectionMobile: 32,
};

export const RADIUS = {
  none: 0,
  xs: 1,
  sm: 2,
  full: 9999,
};

export const FONT_FAMILIES = {
  regular: "Inter_400Regular",
  bold: "Inter_700Bold",
  brand: "Magesta",
};

const regularFont = {
  fontFamily: FONT_FAMILIES.regular,
  fontWeight: Platform.OS === "android" ? undefined : "400",
};

const boldFont = {
  fontFamily: FONT_FAMILIES.bold,
  fontWeight: Platform.OS === "android" ? undefined : "700",
};

export const TYPE_SCALE = {
  displayXl: {
    ...boldFont,
    fontSize: 36,
    lineHeight: 45,
    letterSpacing: 0,
  },
  displayLg: {
    ...boldFont,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: 0,
  },
  headingXl: {
    ...boldFont,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: 0,
  },
  headingLg: {
    ...regularFont,
    fontSize: 22,
    lineHeight: 34,
    letterSpacing: 0,
  },
  headingMd: {
    ...boldFont,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: 0,
  },
  headingSm: {
    ...boldFont,
    fontSize: 18,
    lineHeight: 25,
    letterSpacing: 0,
  },
  cardTitle: {
    ...boldFont,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyMd: {
    ...regularFont,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodyStrong: {
    ...boldFont,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
  bodySm: {
    ...regularFont,
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: 0,
  },
  buttonLg: {
    ...boldFont,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0,
  },
  buttonMd: {
    ...boldFont,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
  },
  buttonSm: {
    ...boldFont,
    fontSize: 14,
    lineHeight: 16,
    letterSpacing: 0.14,
  },
  linkMd: {
    ...regularFont,
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0,
  },
  captionMd: {
    ...boldFont,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  captionSm: {
    ...regularFont,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  captionXs: {
    ...boldFont,
    fontSize: 11,
    lineHeight: 13,
    letterSpacing: 0.3,
  },
  utilityXs: {
    ...boldFont,
    fontSize: 10,
    lineHeight: 15,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
};

/**
 * NVIDIA uses flat hairline cards (Level 0–2) and allows a single subtle
 * 5px ambient shadow ONLY on sticky chrome (FloatingTabBar / modal sheet).
 */
export const ELEVATION = {
  flat: {},
  stickyChrome: Platform.select({
    web: {
      boxShadow: "0px 0px 5px 0px rgba(0,0,0,0.3)",
    },
    default: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
      elevation: 4,
    },
  }),
};

export const LIGHT_THEME = {
  mode: "light",
  isDark: false,
  headerStatusBarStyle: "light-content",
  bodyStatusBarStyle: "dark-content",
  colors: {
    // Brand
    primary: NVIDIA_PALETTE.primary,
    primaryPressed: NVIDIA_PALETTE.primaryDark,
    onPrimary: NVIDIA_PALETTE.onPrimary,
    primarySoft: "#F2F8E6",
    accentGreenPale: NVIDIA_PALETTE.accentGreenPale,

    // Surfaces
    canvas: NVIDIA_PALETTE.canvas,
    surface: NVIDIA_PALETTE.canvas,
    surfaceSoft: NVIDIA_PALETTE.surfaceSoft,
    surfaceDark: NVIDIA_PALETTE.surfaceDark,
    surfaceElevated: NVIDIA_PALETTE.surfaceElevated,
    surfaceMuted: NVIDIA_PALETTE.surfaceSoft,

    // Hairlines & Borders
    border: NVIDIA_PALETTE.hairline,
    borderStrong: NVIDIA_PALETTE.hairlineStrong,
    borderOnDark: NVIDIA_PALETTE.hairlineStrong,
    borderFocused: NVIDIA_PALETTE.primary,
    borderError: NVIDIA_PALETTE.error,

    // Text
    text: NVIDIA_PALETTE.ink,
    textBody: NVIDIA_PALETTE.body,
    textMuted: NVIDIA_PALETTE.mute,
    textSubtle: NVIDIA_PALETTE.stone,
    textDisabled: NVIDIA_PALETTE.ash,
    onDark: NVIDIA_PALETTE.onDark,
    onDarkMuted: NVIDIA_PALETTE.onDarkMute,
    link: NVIDIA_PALETTE.linkBlue,
    white: "#FFFFFF",
    black: "#000000",

    // Semantic
    error: NVIDIA_PALETTE.error,
    errorDeep: NVIDIA_PALETTE.errorDeep,
    errorSurface: "#FDECEC",
    errorBorder: NVIDIA_PALETTE.error,
    warning: NVIDIA_PALETTE.warning,
    warningBright: NVIDIA_PALETTE.warningBright,
    warningSurface: NVIDIA_PALETTE.accentYellowPale,
    warningBorder: NVIDIA_PALETTE.warning,
    success: NVIDIA_PALETTE.successDeep,
    successSurface: "#EFF7E3",
    successBorder: NVIDIA_PALETTE.successDeep,
    info: NVIDIA_PALETTE.linkBlue,
    infoSurface: "#EDF3FB",
    infoBorder: NVIDIA_PALETTE.linkBlue,

    // Editorial
    accentPurple: NVIDIA_PALETTE.accentPurple,
    accentPurpleDeep: NVIDIA_PALETTE.accentPurpleDeep,
    accentPurplePale: NVIDIA_PALETTE.accentPurplePale,
    accentYellowPale: NVIDIA_PALETTE.accentYellowPale,

    // Floating Tab Bar (dark frame over light canvas)
    tabBarBg: NVIDIA_PALETTE.surfaceDark,
    tabBarBorder: NVIDIA_PALETTE.hairlineStrong,
    tabBarActiveBg: NVIDIA_PALETTE.primary,
    tabBarActiveInk: NVIDIA_PALETTE.onPrimary,
    tabBarInactiveInk: "rgba(255,255,255,0.72)",

    // Skeleton & Overlay
    skeleton: "#E6E6E6",
    skeletonHighlight: "#D4D4D4",
    overlay: "rgba(0,0,0,0.55)",
    transparent: "transparent",
  },
  spacing: SPACING,
  radius: RADIUS,
  typography: TYPE_SCALE,
  fonts: FONT_FAMILIES,
  elevation: ELEVATION,
};

export const DARK_THEME = {
  mode: "dark",
  isDark: true,
  headerStatusBarStyle: "light-content",
  bodyStatusBarStyle: "light-content",
  colors: {
    // Brand
    primary: NVIDIA_PALETTE.primary,
    primaryPressed: NVIDIA_PALETTE.primaryDark,
    onPrimary: NVIDIA_PALETTE.onPrimary,
    primarySoft: "#1E2A0B",
    accentGreenPale: NVIDIA_PALETTE.accentGreenPale,

    // Surfaces
    canvas: NVIDIA_PALETTE.surfaceDark,
    surface: NVIDIA_PALETTE.surfaceElevated,
    surfaceSoft: "#121212",
    surfaceDark: NVIDIA_PALETTE.surfaceDark,
    surfaceElevated: "#242424",
    surfaceMuted: "#1A1A1A",

    // Hairlines & Borders
    border: NVIDIA_PALETTE.hairlineStrong,
    borderStrong: "#7A7A7A",
    borderOnDark: NVIDIA_PALETTE.hairlineStrong,
    borderFocused: NVIDIA_PALETTE.primary,
    borderError: NVIDIA_PALETTE.error,

    // Text
    text: NVIDIA_PALETTE.onDark,
    textBody: "rgba(255,255,255,0.88)",
    textMuted: NVIDIA_PALETTE.onDarkMute,
    textSubtle: NVIDIA_PALETTE.ash,
    textDisabled: NVIDIA_PALETTE.mute,
    onDark: NVIDIA_PALETTE.onDark,
    onDarkMuted: NVIDIA_PALETTE.onDarkMute,
    link: NVIDIA_PALETTE.primary,
    white: "#FFFFFF",
    black: "#000000",

    // Semantic
    error: NVIDIA_PALETTE.error,
    errorDeep: NVIDIA_PALETTE.errorDeep,
    errorSurface: "#260909",
    errorBorder: NVIDIA_PALETTE.error,
    warning: NVIDIA_PALETTE.warningBright,
    warningBright: NVIDIA_PALETTE.warningBright,
    warningSurface: "#2B1904",
    warningBorder: NVIDIA_PALETTE.warningBright,
    success: NVIDIA_PALETTE.primary,
    successSurface: "#172408",
    successBorder: NVIDIA_PALETTE.primary,
    info: "#6BA4FF",
    infoSurface: "#0C1B33",
    infoBorder: "#3D7AE0",

    // Editorial
    accentPurple: NVIDIA_PALETTE.accentPurple,
    accentPurpleDeep: NVIDIA_PALETTE.accentPurpleDeep,
    accentPurplePale: "#2B1338",
    accentYellowPale: "#2B240A",

    // Floating Tab Bar (elevated #1A1A1A pill stands out on #000000 canvas)
    tabBarBg: NVIDIA_PALETTE.surfaceElevated,
    tabBarBorder: NVIDIA_PALETTE.hairlineStrong,
    tabBarActiveBg: NVIDIA_PALETTE.primary,
    tabBarActiveInk: NVIDIA_PALETTE.onPrimary,
    tabBarInactiveInk: "rgba(255,255,255,0.72)",

    // Skeleton & Overlay
    skeleton: "#1A1A1A",
    skeletonHighlight: "#2E2E2E",
    overlay: "rgba(0,0,0,0.78)",
    transparent: "transparent",
  },
  spacing: SPACING,
  radius: RADIUS,
  typography: TYPE_SCALE,
  fonts: FONT_FAMILIES,
  elevation: ELEVATION,
};
