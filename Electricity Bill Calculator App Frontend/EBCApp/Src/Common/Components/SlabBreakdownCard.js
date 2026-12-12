import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";
import {
  formatCurrency,
  formatRate,
  slabLabel,
} from "../../ReadingsScreen/Utils/formatMonthYear";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    table: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.sm,
      overflow: "hidden",
    },
    tableRounded: {
      borderRadius: 14,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: spacing.md,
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
    left: {
      flex: 1,
    },
    slabName: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
    },
    slabMeta: {
      ...typography.captionSm,
      color: colors.textMuted,
      marginTop: 2,
      fontVariant: ["tabular-nums"],
    },
    cost: {
      ...typography.bodyStrong,
      color: colors.primary,
      marginLeft: spacing.md,
      fontVariant: ["tabular-nums"],
    },
  };
};

const SlabBreakdownCard = ({ slabs, rounded = false }) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.table, rounded && styles.tableRounded]}>
      {slabs.map((slab, idx) => (
        <View
          key={slab.slabType || idx}
          style={[
            styles.row,
            idx % 2 === 1 && styles.rowAlt,
            idx < slabs.length - 1 && styles.rowDivider,
          ]}
        >
          <View style={styles.left}>
            <Text style={styles.slabName}>{slabLabel(slab.slabType)}</Text>
            <Text style={styles.slabMeta}>
              {slab.units} kWh × Rs {formatRate(slab.ratePerUnit)}
            </Text>
          </View>
          <Text style={styles.cost}>{formatCurrency(slab.cost)}</Text>
        </View>
      ))}
    </View>
  );
};

export default SlabBreakdownCard;
