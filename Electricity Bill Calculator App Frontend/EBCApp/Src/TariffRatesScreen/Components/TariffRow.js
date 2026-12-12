import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";
import { formatCurrency } from "../../ReadingsScreen/Utils/formatMonthYear";
import { formatSlabLabel } from "../Utils/formatSlabLabel";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    row: {
      flexDirection: "row",
      alignItems: "center",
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
    cell1: {
      width: "50%",
      ...typography.bodySm,
      color: colors.text,
      paddingRight: 8,
    },
    cell2: {
      width: "25%",
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "right",
      paddingRight: 8,
      fontVariant: ["tabular-nums"],
    },
    cell3: {
      width: "25%",
      ...typography.bodyStrong,
      fontSize: 14,
      textAlign: "right",
      fontVariant: ["tabular-nums"],
    },
  };
};

const TariffRow = ({ slab, accent, index = 0, isLast = false }) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View
      style={[
        styles.row,
        index % 2 === 1 && styles.rowAlt,
        !isLast && styles.rowDivider,
      ]}
    >
      <Text style={styles.cell1} numberOfLines={1} maxFontSizeMultiplier={1.25}>
        {formatSlabLabel(slab.type)}
      </Text>
      <Text style={styles.cell2} numberOfLines={1} maxFontSizeMultiplier={1.25}>
        {formatCurrency(slab.fixedCharges)}
      </Text>
      <Text
        style={[styles.cell3, { color: accent }]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.25}
      >
        {formatCurrency(slab.applicableCharges)}
      </Text>
    </View>
  );
};

export default TariffRow;
