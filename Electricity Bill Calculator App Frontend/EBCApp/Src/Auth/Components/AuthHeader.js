import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import CornerSquare from "../../Common/Components/CornerSquare";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    header: {
      position: "relative",
      backgroundColor: colors.surfaceDark,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.borderOnDark,
      padding: spacing.xl,
      marginBottom: spacing.lg,
      overflow: "hidden",
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      marginBottom: spacing.sm,
    },
    badge: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      ...typography.headingXl,
      color: colors.onDark,
      flex: 1,
    },
    subtitle: {
      ...typography.bodySm,
      color: colors.onDarkMuted,
    },
  };
};

const AuthHeader = ({ iconName, title, subtitle }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.header}>
      <CornerSquare size={14} position="top-left" />
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Ionicons name={iconName} size={22} color={colors.onPrimary} />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

export default AuthHeader;
