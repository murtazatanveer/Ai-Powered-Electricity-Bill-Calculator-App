import { Pressable, Text, View } from "react-native";
import { useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    button: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      minHeight: 40,
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.lg,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    buttonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    buttonPressed: {
      borderColor: colors.primary,
    },
    label: {
      ...typography.buttonSm,
      color: colors.text,
    },
    labelActive: {
      color: colors.onPrimary,
    },
    badge: {
      minWidth: 20,
      height: 20,
      paddingHorizontal: 5,
      borderRadius: 999,
      backgroundColor: "rgba(255, 255, 255, 0.35)",
      alignItems: "center",
      justifyContent: "center",
      marginLeft: spacing.xxs,
    },
    badgeText: {
      ...typography.captionXs,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
  };
};

const FilterButton = ({ onPress, activeCount = 0 }) => {
  const styles = useThemedStyles(createStyles);
  const isActive = activeCount > 0;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        isActive ? `Filters (${activeCount} active)` : "Filters"
      }
      style={({ pressed }) => [
        styles.button,
        isActive && styles.buttonActive,
        pressed && !isActive && styles.buttonPressed,
      ]}
    >
      <Text
        style={[styles.label, isActive && styles.labelActive]}
        maxFontSizeMultiplier={1.25}
      >
        Filters
      </Text>
      {isActive ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
            {activeCount}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
};

export default FilterButton;
