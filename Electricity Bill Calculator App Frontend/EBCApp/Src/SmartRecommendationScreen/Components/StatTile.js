import { View, Text } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import useCountUp from "../../Common/Hooks/useCountUp";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    tile: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: spacing.lg,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      justifyContent: "space-between",
      minHeight: 112,
    },
    label: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 18,
      color: colors.textMuted,
      marginBottom: spacing.sm,
    },
    valueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 4,
      flexWrap: "wrap",
    },
    value: {
      ...typography.headingXl,
      fontSize: 24,
      lineHeight: 30,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    unit: {
      fontFamily: fonts.regular,
      fontSize: 13,
      lineHeight: 18,
      color: colors.textMuted,
    },
    caption: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      marginTop: 6,
    },
  };
};

const StatTile = ({
  value,
  unit,
  label,
  caption,
  tone = "neutral", // "neutral" | "primary" | "warning" | "error"
}) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  const captionColor =
    tone === "error"
      ? isDark
        ? "#FCA5A5"
        : "#DC2626"
      : tone === "warning"
        ? isDark
          ? colors.warningBright
          : "#B45309"
        : tone === "primary"
          ? isDark
            ? colors.primary
            : colors.primaryPressed
          : colors.textMuted;

  const isNumeric = typeof value === "number" && Number.isFinite(value);
  const animatedValue = useCountUp(isNumeric ? value : 0, 1200);
  const displayValue = isNumeric ? animatedValue : value;

  return (
    <View style={styles.tile}>
      <Text style={styles.label} numberOfLines={2} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>

      <View>
        <View style={styles.valueRow}>
          <Text
            style={styles.value}
            numberOfLines={1}
            maxFontSizeMultiplier={1.25}
          >
            {displayValue}
          </Text>
          {unit ? (
            <Text style={styles.unit} maxFontSizeMultiplier={1.25}>
              {unit}
            </Text>
          ) : null}
        </View>

        {caption ? (
          <Text
            style={[styles.caption, { color: captionColor }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {caption}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

export default StatTile;
