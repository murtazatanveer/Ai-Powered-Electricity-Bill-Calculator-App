import { View, Text, Pressable } from "react-native";
import { useThemedStyles } from "../../Theme";

const METER_PHASES = ["Single Phase", "Three Phase"];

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
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      paddingVertical: spacing.md,
      minHeight: 48,
    },
    cardSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    label: {
      ...typography.buttonSm,
      color: colors.text,
    },
    labelSelected: {
      color: colors.onPrimary,
    },
    errorText: {
      ...typography.captionSm,
      color: colors.error,
      marginTop: spacing.xs,
    },
  };
};

const PhaseSelector = ({ value, onChange, error }) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel} maxFontSizeMultiplier={1.3}>
        Meter Phase
      </Text>

      <View style={styles.row}>
        {METER_PHASES.map((phase) => {
          const isSelected = value === phase;
          return (
            <Pressable
              key={phase}
              onPress={() => onChange?.(phase)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              style={[styles.card, isSelected && styles.cardSelected]}
            >
              <Text
                style={[styles.label, isSelected && styles.labelSelected]}
                maxFontSizeMultiplier={1.25}
              >
                {phase}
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

export default PhaseSelector;
