import { View, Text } from "react-native";
import { useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
  return {
    container: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingBottom: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: spacing.sm,
    },
    label: {
      ...typography.cardTitle,
      fontSize: 15,
      color: colors.text,
    },
    pill: {
      minWidth: 28,
      paddingHorizontal: spacing.sm,
      paddingVertical: 3,
      borderRadius: 999,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    pillText: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      color: colors.primary,
      fontVariant: ["tabular-nums"],
    },
  };
};

const MonthSectionHeader = ({ label, count }) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <Text style={styles.label} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
      <View style={styles.pill}>
        <Text style={styles.pillText} maxFontSizeMultiplier={1.25}>
          {count ?? 0}
        </Text>
      </View>
    </View>
  );
};

export default MonthSectionHeader;
