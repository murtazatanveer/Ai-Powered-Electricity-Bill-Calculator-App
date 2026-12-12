import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";
import { formatCurrency } from "../../ReadingsScreen/Utils/formatMonthYear";

const LINE_ITEMS = [
  { key: "costOfElectricity", label: "Cost of Electricity" },
  { key: "fixedCharges", label: "Fixed Charges" },
  { key: "electricityDuty", label: "Electricity Duty" },
  { key: "fcSurcharge", label: "FC Surcharge" },
  { key: "QTA", label: "QTA" },
  { key: "FPA", label: "FPA" },
  { key: "tvFee", label: "TV Fee" },
  { key: "GST", label: "GST" },
];

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    table: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: theme.radius.sm,
      overflow: "hidden",
    },
    tableRounded: {
      borderRadius: 14,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      backgroundColor: colors.surface,
    },
    rowAlt: {
      backgroundColor: colors.surfaceSoft,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    label: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    value: {
      ...typography.bodySm,
      fontFamily: theme.fonts.bold,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    gstRow: {
      backgroundColor: colors.surfaceDark,
      borderTopWidth: 1,
      borderTopColor: colors.primary,
      borderBottomWidth: 0,
    },
    gstRowSurface: {
      backgroundColor: colors.surfaceSoft,
    },
    gstLabel: {
      ...typography.bodyStrong,
      color: colors.onDark,
    },
    gstLabelSurface: {
      color: colors.text,
    },
    gstValue: {
      ...typography.bodyStrong,
      color: colors.primary,
      fontVariant: ["tabular-nums"],
    },
  };
};

const BillBreakdownCard = ({
  breakdown,
  rounded = false,
  surfaceVariant = "dark",
}) => {
  const styles = useThemedStyles(createStyles);
  if (!breakdown) return null;
  const isSurface = surfaceVariant === "surface";
  const visibleItems = LINE_ITEMS.filter(
    (item) => breakdown[item.key] !== undefined && breakdown[item.key] !== null,
  );

  return (
    <View style={[styles.table, rounded && styles.tableRounded]}>
      {visibleItems.map((item, idx) => {
        const value = breakdown[item.key];
        const isGST = item.key === "GST";
        return (
          <View
            key={item.key}
            style={[
              styles.row,
              idx % 2 === 1 && !isGST && styles.rowAlt,
              idx < visibleItems.length - 1 && styles.rowDivider,
              isGST && styles.gstRow,
              isGST && isSurface && styles.gstRowSurface,
            ]}
          >
            <Text
              style={[
                styles.label,
                isGST && styles.gstLabel,
                isGST && isSurface && styles.gstLabelSurface,
              ]}
            >
              {item.label}
            </Text>
            <Text style={[styles.value, isGST && styles.gstValue]}>
              {formatCurrency(value)}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

export default BillBreakdownCard;
