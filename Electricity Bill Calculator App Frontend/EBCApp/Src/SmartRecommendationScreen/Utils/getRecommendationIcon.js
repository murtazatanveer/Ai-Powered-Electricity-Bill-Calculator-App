/**
 * Picks an icon + NVIDIA semantic color for a suggestion string based on keywords.
 */
export const getRecommendationIcon = (text = "", colors = {}) => {
  const lower = text.toLowerCase();
  const primary = colors.primary || "#76B900";
  const info = colors.info || "#0046A4";
  const warning = colors.warning || "#DF6500";
  const error = colors.error || "#E52020";

  if (
    lower.includes("pace") ||
    lower.includes("faster") ||
    lower.includes("slower") ||
    lower.includes("daily") ||
    lower.includes("per day")
  ) {
    return { icon: "speedometer-outline", color: info };
  }

  if (
    lower.includes("status") ||
    lower.includes("protected") ||
    lower.includes("lifeline") ||
    lower.includes("tier") ||
    lower.includes("threshold")
  ) {
    return { icon: "shield-outline", color: warning };
  }

  if (
    lower.includes("bill") ||
    lower.includes("rs") ||
    lower.includes("cost") ||
    lower.includes("rupee") ||
    lower.includes("pay")
  ) {
    return { icon: "cash-outline", color: error };
  }

  if (
    lower.includes("consume") ||
    lower.includes("usage") ||
    lower.includes("units")
  ) {
    return { icon: "flash-outline", color: primary };
  }

  return { icon: "bulb-outline", color: primary };
};
