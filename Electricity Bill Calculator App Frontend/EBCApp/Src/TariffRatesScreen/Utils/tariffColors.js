/**
 * Returns theme-aware semantic accents for a given tariff category.
 */
export const getCategoryColors = (categoryKey, colors) => {
  switch (categoryKey) {
    case "lifeline":
      return {
        accent: colors.info,
        tint: colors.infoSurface,
        border: colors.infoBorder,
        label: "Lifeline",
      };
    case "protected":
      return {
        accent: colors.success,
        tint: colors.successSurface,
        border: colors.successBorder,
        label: "Protected",
      };
    case "unprotected":
      return {
        accent: colors.warning,
        tint: colors.warningSurface,
        border: colors.warningBorder,
        label: "Unprotected",
      };
    default:
      return {
        accent: colors.primary,
        tint: colors.primarySoft,
        border: colors.primary,
        label: categoryKey,
      };
  }
};
