import { View, Text } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";

const getStatusTone = (status, isDark, colors) => {
  if (status === "Protected") {
    return {
      bg: isDark ? "#132406" : "#F1F9E4",
      border: isDark ? "#3F6B00" : "#C5E489",
      text: isDark ? colors.primary : "#2E6300",
    };
  }
  if (status === "Lifeline") {
    return {
      bg: isDark ? "#0F1D33" : "#EFF6FF",
      border: isDark ? "#254E85" : "#BFDBFE",
      text: isDark ? "#7DB4FF" : "#1D4ED8",
    };
  }
  return {
    bg: isDark ? "#2A1B0A" : "#FFF7ED",
    border: isDark ? "#7C450D" : "#FED7AA",
    text: isDark ? colors.warningBright : "#B45309",
  };
};

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      padding: spacing.lg,
      gap: spacing.md,
    },
    title: {
      ...typography.cardTitle,
      color: colors.text,
    },
    transitionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      flexWrap: "wrap",
    },
    chip: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
    },
    chipText: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
    },
    arrowText: {
      fontFamily: fonts.bold,
      fontSize: 14,
      color: colors.textMuted,
    },
    legendRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: spacing.md,
    },
    legendText: {
      ...typography.captionSm,
      color: colors.textMuted,
    },
    legendBold: {
      color: colors.text,
      fontFamily: fonts.bold,
      fontVariant: ["tabular-nums"],
    },
  };
};

const StatusRiskBanner = ({
  currentStatus,
  nextStatus,
  nextThreshold,
  projectedMonthUnits,
}) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  const currentTone = getStatusTone(currentStatus, isDark, colors);
  const nextTone = getStatusTone(nextStatus, isDark, colors);

  const threshold = Number(nextThreshold) || 0;
  const projected = Number(projectedMonthUnits) || 0;

  return (
    <View style={styles.card}>
      <Text style={styles.title} maxFontSizeMultiplier={1.3}>
        Status change impact
      </Text>

      <View style={styles.transitionRow}>
        <View
          style={[
            styles.chip,
            {
              backgroundColor: currentTone.bg,
              borderColor: currentTone.border,
            },
          ]}
        >
          <Text
            style={[styles.chipText, { color: currentTone.text }]}
            maxFontSizeMultiplier={1.25}
          >
            {currentStatus}
          </Text>
        </View>

        <Text style={styles.arrowText} maxFontSizeMultiplier={1.2}>
          →
        </Text>

        <View
          style={[
            styles.chip,
            {
              backgroundColor: nextTone.bg,
              borderColor: nextTone.border,
            },
          ]}
        >
          <Text
            style={[styles.chipText, { color: nextTone.text }]}
            maxFontSizeMultiplier={1.25}
          >
            {nextStatus}
          </Text>
        </View>
      </View>

      <View style={styles.legendRow}>
        <Text style={styles.legendText} maxFontSizeMultiplier={1.3}>
          Projected{" "}
          <Text style={styles.legendBold}>{Math.round(projected)} units</Text>
        </Text>
        <Text style={styles.legendText} maxFontSizeMultiplier={1.3}>
          Threshold <Text style={styles.legendBold}>{threshold} units</Text>
        </Text>
      </View>
    </View>
  );
};

export default StatusRiskBanner;
