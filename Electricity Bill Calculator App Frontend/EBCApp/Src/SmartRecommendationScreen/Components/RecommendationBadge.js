import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    wrap: {
      alignSelf: "flex-start",
      marginBottom: spacing.md,
    },
    badge: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      paddingVertical: 6,
      paddingHorizontal: spacing.md,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceDark,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    text: {
      ...typography.utilityXs,
      color: colors.primary,
    },
  };
};

const RecommendationBadge = ({ label = "Your Recommendation" }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.wrap}>
      <View style={styles.badge}>
        <Ionicons name="bulb" size={13} color={colors.primary} />
        <Text style={styles.text}>{label}</Text>
      </View>
    </View>
  );
};

export default RecommendationBadge;
