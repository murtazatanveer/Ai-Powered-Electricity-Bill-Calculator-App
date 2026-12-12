export const getStatusUpdatedLabel = (statusUpdated) => {
  if (statusUpdated === true) return "Auto-updated";
  if (statusUpdated === false) return "Not auto-updated";
  return "—";
};

export const getStatusUpdatedMeta = (statusUpdated, colors) => {
  if (statusUpdated === true) {
    return {
      icon: "sync-outline",
      color: colors?.primary || "#76B900",
      label: "Auto-updated",
    };
  }
  return {
    icon: "remove-outline",
    color: colors?.textSubtle || "#898989",
    label: "Not auto-updated",
  };
};
