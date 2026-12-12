import { View, Text, ScrollView, Pressable } from "react-native";
import { useThemedStyles } from "../../Theme";
import { formatCurrency } from "../../ReadingsScreen/Utils/formatMonthYear";

const BAR_AREA_HEIGHT = 152;
const MIN_BAR_HEIGHT = 10;

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    axisCaption: {
      ...typography.captionSm,
      color: colors.textMuted,
      marginBottom: spacing.md,
    },
    scrollContent: {
      paddingRight: spacing.sm,
      gap: spacing.xs,
      alignItems: "flex-end",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      paddingBottom: spacing.sm,
    },
    barColumn: {
      minWidth: 48,
      paddingHorizontal: 4,
      paddingVertical: 4,
      borderRadius: radius.sm,
      alignItems: "center",
    },
    barColumnPressed: {
      backgroundColor: colors.primarySoft,
    },
    valueLabel: {
      ...typography.captionSm,
      color: colors.textMuted,
      marginBottom: 6,
      fontVariant: ["tabular-nums"],
    },
    valueLabelSelected: {
      color: colors.primary,
      fontFamily: theme.fonts.bold,
    },
    barTrack: {
      height: BAR_AREA_HEIGHT,
      width: 28,
      justifyContent: "flex-end",
      alignItems: "center",
    },
    bar: {
      width: "100%",
      borderTopLeftRadius: radius.sm,
      borderTopRightRadius: radius.sm,
      borderBottomLeftRadius: 0,
      borderBottomRightRadius: 0,
    },
    barDefault: {
      backgroundColor: colors.border,
    },
    barSelected: {
      backgroundColor: colors.primary,
    },
    monthLabel: {
      marginTop: spacing.xs,
      ...typography.captionXs,
      color: colors.textMuted,
    },
    monthLabelSelected: {
      color: colors.primary,
    },
    empty: {
      paddingVertical: spacing.xxl,
      alignItems: "center",
    },
    emptyText: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
  };
};

const UnitsBarChart = ({ data, selectedIndex, onSelect }) => {
  const styles = useThemedStyles(createStyles);

  if (!data || data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No billing history yet.</Text>
      </View>
    );
  }

  const ordered = [...data].reverse();
  const reverseIndexMap = ordered.map((_, idx) => ordered.length - 1 - idx);
  const maxUnits = Math.max(...ordered.map((d) => d.units || 0), 1);

  return (
    <View>
      <Text style={styles.axisCaption}>Units consumed (kWh) · tap a month</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {ordered.map((item, position) => {
          const originalIndex = reverseIndexMap[position];
          const isSelected = originalIndex === selectedIndex;
          const units = item.units || 0;
          const ratio = units / maxUnits;
          const barHeight = Math.max(ratio * BAR_AREA_HEIGHT, MIN_BAR_HEIGHT);
          const monthShort = (item.month || "").split(" ")[0] || "-";

          return (
            <Pressable
              key={`${item.month}-${originalIndex}`}
              accessibilityRole="button"
              accessibilityLabel={`${item.month}: ${units} kWh, ${formatCurrency(item.bill)}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect?.(originalIndex)}
              style={({ pressed }) => [
                styles.barColumn,
                pressed && styles.barColumnPressed,
              ]}
            >
              <Text
                style={[
                  styles.valueLabel,
                  isSelected && styles.valueLabelSelected,
                ]}
              >
                {units}
              </Text>

              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: barHeight },
                    isSelected ? styles.barSelected : styles.barDefault,
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.monthLabel,
                  isSelected && styles.monthLabelSelected,
                ]}
                numberOfLines={1}
              >
                {monthShort}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default UnitsBarChart;
