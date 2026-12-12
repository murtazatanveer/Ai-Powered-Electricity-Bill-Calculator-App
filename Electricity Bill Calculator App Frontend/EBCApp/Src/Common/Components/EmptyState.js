import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import CornerSquare from "./CornerSquare";
import PrimaryButton from "./PrimaryButton";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    container: {
      position: "relative",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.xxl,
      paddingHorizontal: spacing.xl,
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    iconBox: {
      width: 64,
      height: 64,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceDark,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.lg,
    },
    title: {
      ...typography.headingMd,
      color: colors.text,
      textAlign: "center",
    },
    message: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      marginTop: spacing.sm,
      maxWidth: 300,
    },
    rule: {
      width: 48,
      height: 2,
      backgroundColor: colors.primary,
      marginTop: spacing.lg,
    },
    actionButton: {
      marginTop: spacing.lg,
      minWidth: 180,
    },
  };
};

const EmptyState = ({
  icon = "file-tray-outline",
  title = "Nothing here yet",
  message = "",
  actionLabel = "",
  onAction = null,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <CornerSquare size={12} position="top-left" />
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={30} color={colors.primary} />
      </View>

      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.rule} />

      {actionLabel && onAction ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          iconName="refresh-outline"
          style={styles.actionButton}
        />
      ) : null}
    </View>
  );
};

export default EmptyState;
