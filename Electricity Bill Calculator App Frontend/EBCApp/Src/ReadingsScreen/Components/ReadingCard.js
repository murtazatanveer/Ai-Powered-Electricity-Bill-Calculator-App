import { memo } from "react";
import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import { formatReadingDate, formatCurrency } from "../Utils/formatMonthYear";

const getStatusMeta = (status, colors) => {
  if (status === "Protected")
    return {
      color: colors.success,
      bg: colors.successSurface,
      border: colors.successBorder,
    };
  if (status === "Lifeline")
    return {
      color: colors.info,
      bg: colors.infoSurface,
      border: colors.infoBorder,
    };
  return {
    color: colors.warning,
    bg: colors.warningSurface,
    border: colors.warningBorder,
  };
};

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    card: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceSoft,
      borderRadius: 14,
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      marginBottom: spacing.sm,
      gap: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardPressed: {
      borderColor: colors.primary,
    },
    cardLast: {
      marginBottom: 0,
    },
    middle: {
      flex: 1,
      gap: 3,
      alignItems: "flex-start",
    },
    topLine: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      flexWrap: "wrap",
    },
    date: {
      ...typography.captionSm,
      color: colors.textMuted,
    },
    units: {
      ...typography.bodyStrong,
      fontSize: 15,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    unitsUnit: {
      ...typography.captionSm,
      color: colors.textMuted,
    },
    statusTag: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: 999,
      borderWidth: 1,
    },
    statusText: {
      fontFamily: fonts.bold,
      fontSize: 10,
      lineHeight: 14,
    },
    billValue: {
      ...typography.bodyStrong,
      fontSize: 15,
      color: isDark ? colors.primary : colors.primaryPressed,
      fontVariant: ["tabular-nums"],
    },
    deleteButton: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: colors.errorSurface,
      borderWidth: 1,
      borderColor: colors.errorBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    deleteButtonPressed: {
      opacity: 0.75,
    },
  };
};

const ReadingCard = memo(
  ({ reading, onPress, onDelete, isLast = false, canDelete = false }) => {
    const { colors } = useTheme();
    const styles = useThemedStyles(createStyles);
    const meta = getStatusMeta(reading.status, colors);
    const consumedUnits = reading.consumedUnits ?? 0;
    const totalBill = reading.totalBill ?? 0;

    return (
      <Pressable
        style={({ pressed }) => [
          styles.card,
          isLast && styles.cardLast,
          pressed && styles.cardPressed,
        ]}
        onPress={() => onPress?.(reading)}
        accessibilityRole="button"
        accessibilityLabel={`Reading ${consumedUnits} kWh, ${formatCurrency(totalBill)}`}
      >
        <View style={styles.middle}>
          <View style={styles.topLine}>
            <Text style={styles.date} maxFontSizeMultiplier={1.25}>
              {formatReadingDate(reading.createdAt)}
            </Text>
            <View
              style={[
                styles.statusTag,
                { backgroundColor: meta.bg, borderColor: meta.border },
              ]}
            >
              <Text
                style={[styles.statusText, { color: meta.color }]}
                maxFontSizeMultiplier={1.2}
              >
                {reading.status}
              </Text>
            </View>
          </View>

          <Text style={styles.units} maxFontSizeMultiplier={1.25}>
            {consumedUnits} <Text style={styles.unitsUnit}>kWh</Text>
          </Text>
        </View>

        <Text style={styles.billValue} maxFontSizeMultiplier={1.25}>
          {formatCurrency(totalBill)}
        </Text>

        {canDelete ? (
          <Pressable
            onPress={() => onDelete?.(reading)}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.deleteButtonPressed,
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Delete latest reading"
          >
            <Ionicons name="trash-outline" size={16} color={colors.error} />
          </Pressable>
        ) : null}
      </Pressable>
    );
  },
);

export default ReadingCard;
