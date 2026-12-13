import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";
import { formatCurrency } from "../../ReadingsScreen/Utils/formatMonthYear";
import {
  formatNextReadingDate,
  formatOrdinalDate,
} from "../Utils/formatNextReadingDate";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    ledger: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      marginBottom: spacing.lg,
      overflow: "hidden",
    },
    heroBlock: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "#262626" : "#EFEFEF",
    },
    heroLabel: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 18,
      color: colors.textMuted,
    },
    heroAmount: {
      ...typography.displayXl,
      color: isDark ? colors.primary : colors.primaryPressed,
      marginTop: 4,
      fontVariant: ["tabular-nums"],
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 13,
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
      backgroundColor: colors.surface,
    },
    rowAlt: {
      backgroundColor: isDark ? "#141414" : "#FAFAFA",
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "#262626" : "#EFEFEF",
    },
    rowLabel: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    rowValue: {
      ...typography.bodyStrong,
      fontSize: 14,
      lineHeight: 20,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
  };
};

const LedgerRow = ({ label, value, alt = false, isLast = false, styles }) => (
  <View
    style={[
      styles.row,
      alt && styles.rowAlt,
      !isLast && styles.rowDivider,
    ]}
  >
    <Text style={styles.rowLabel} maxFontSizeMultiplier={1.3}>
      {label}
    </Text>
    <Text style={styles.rowValue} maxFontSizeMultiplier={1.3}>
      {value}
    </Text>
  </View>
);

const QuickStatGrid = ({ data }) => {
  const styles = useThemedStyles(createStyles);
  const currentEntry = data.billingHistory?.[0] ?? null;
  const currentBill = currentEntry?.bill ?? 0;
  const currentMonth = currentEntry?.month ?? "Current month";
  const runningUnits = data.monthlyRunningUnits ?? 0;
  const nextReadingLabel = formatNextReadingDate(data.readingDate);
  const historyCount = data.billingHistory?.length ?? 0;
  const lastUpdatedLabel = formatOrdinalDate(data.updatedAt) || "-";

  return (
    <View style={styles.ledger}>
      <View style={styles.heroBlock}>
        <Text style={styles.heroLabel} maxFontSizeMultiplier={1.3}>
          Latest bill · {currentMonth}
        </Text>
        <Text style={styles.heroAmount} maxFontSizeMultiplier={1.25}>
          {formatCurrency(currentBill)}
        </Text>
      </View>

      <View>
        <LedgerRow
          label="Monthly running units"
          value={`${Number(runningUnits).toLocaleString("en-PK")} kWh`}
          styles={styles}
        />
        <LedgerRow
          label="Next reading date"
          value={nextReadingLabel}
          alt
          styles={styles}
        />
        <LedgerRow
          label="Billing history"
          value={`${historyCount} ${historyCount === 1 ? "month" : "months"}`}
          styles={styles}
        />
        <LedgerRow
          label="Last Updated"
          value={lastUpdatedLabel}
          alt
          isLast
          styles={styles}
        />
      </View>
    </View>
  );
};

export default QuickStatGrid;
