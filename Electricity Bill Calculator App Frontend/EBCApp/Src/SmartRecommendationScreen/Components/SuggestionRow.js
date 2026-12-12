import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import { getRecommendationIcon } from "../Utils/getRecommendationIcon";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingVertical: spacing.md,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    accent: {
      width: 3,
      alignSelf: "stretch",
      minHeight: 28,
    },
    iconWrap: {
      width: 34,
      height: 34,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceDark,
      borderWidth: 1,
      borderColor: colors.borderOnDark,
      alignItems: "center",
      justifyContent: "center",
    },
    text: {
      flex: 1,
      ...typography.bodySm,
      color: colors.textBody,
    },
  };
};

const SuggestionRow = ({ text, isLast = false }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { icon, color } = getRecommendationIcon(text, colors);

  return (
    <View style={[styles.row, !isLast && styles.rowDivider]}>
      <View style={[styles.accent, { backgroundColor: color }]} />
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

export default SuggestionRow;
