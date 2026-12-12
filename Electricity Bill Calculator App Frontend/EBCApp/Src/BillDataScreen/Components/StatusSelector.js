import { View, Text, Pressable } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";

const STATUSES = ["Protected", "Not Protected", "Lifeline"];

const getStatusColor = (status, colors) => {
  if (status === "Protected") return colors.success;
  if (status === "Lifeline") return colors.info;
  return colors.warning;
};

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    fieldGroup: {
      marginBottom: spacing.lg,
    },
    fieldLabel: {
      ...typography.captionMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    row: {
      flexDirection: "row",
      gap: spacing.sm,
    },
    card: {
      flex: 1,
      minHeight: 54,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.sm + 2,
      alignItems: "center",
      justifyContent: "center",
    },
    cardSelected: {
      backgroundColor: colors.surface,
      borderWidth: 2,
    },
    label: {
      ...typography.captionSm,
      color: colors.textMuted,
      textAlign: "center",
    },
    labelSelected: {
      ...typography.bodyStrong,
      fontSize: 13,
      color: colors.text,
    },
    errorText: {
      ...typography.captionSm,
      color: colors.error,
      marginTop: spacing.xs,
    },
  };
};

const StatusSelector = ({ value, onChange, error }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel} maxFontSizeMultiplier={1.3}>
        Current Status
      </Text>

      <View style={styles.row}>
        {STATUSES.map((status) => {
          const accentColor = getStatusColor(status, colors);
          const isSelected = value === status;
          return (
            <Pressable
              key={status}
              onPress={() => onChange?.(status)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              style={[
                styles.card,
                isSelected && styles.cardSelected,
                isSelected && { borderColor: accentColor },
              ]}
            >
              <Text
                style={[styles.label, isSelected && styles.labelSelected]}
                numberOfLines={2}
                maxFontSizeMultiplier={1.25}
              >
                {status}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <Text style={styles.errorText} maxFontSizeMultiplier={1.3}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

export default StatusSelector;
