import { View, Text } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import { formatCurrency } from "../../ReadingsScreen/Utils/formatMonthYear";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography } = theme;
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      overflow: "hidden",
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "#262626" : "#EFEFEF",
    },
    title: {
      ...typography.cardTitle,
      color: colors.text,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.lg,
      paddingVertical: 13,
      gap: spacing.md,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "#262626" : "#EFEFEF",
    },
    rowHighlight: {
      backgroundColor: isDark ? "#261214" : "#FEF2F2",
    },
    rowLabel: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    rowLabelBold: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
    },
    rowValue: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    rowValueBold: {
      ...typography.cardTitle,
      fontVariant: ["tabular-nums"],
    },
  };
};

const Row = ({
  label,
  value,
  isBold = false,
  isLast = false,
  highlight = false,
  valueColor,
  styles,
}) => (
  <View
    style={[
      styles.row,
      !isLast && styles.rowDivider,
      highlight && styles.rowHighlight,
    ]}
  >
    <Text
      style={[styles.rowLabel, isBold && styles.rowLabelBold]}
      maxFontSizeMultiplier={1.3}
    >
      {label}
    </Text>
    <Text
      style={[
        styles.rowValue,
        isBold && styles.rowValueBold,
        valueColor && { color: valueColor },
      ]}
      maxFontSizeMultiplier={1.3}
    >
      {value}
    </Text>
  </View>
);

const BillImpactCard = ({
  currentBillAtCurrentStatus,
  projectedBillAtNextStatus,
  difference,
}) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title} maxFontSizeMultiplier={1.3}>
          Bill impact
        </Text>
      </View>

      <Row
        label="Stay at current status"
        value={formatCurrency(currentBillAtCurrentStatus)}
        styles={styles}
      />
      <Row
        label="Move to next status"
        value={formatCurrency(projectedBillAtNextStatus)}
        styles={styles}
      />
      <Row
        label="Extra cost"
        value={`+ ${formatCurrency(difference)}`}
        isBold
        highlight
        valueColor={isDark ? "#FCA5A5" : colors.error}
        isLast
        styles={styles}
      />
    </View>
  );
};

export default BillImpactCard;
