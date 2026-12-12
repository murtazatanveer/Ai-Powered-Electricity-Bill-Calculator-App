import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import CornerSquare from "./CornerSquare";

/**
 * NVIDIA dark-canvas header chapter (#000000) with 12px #76B900 corner square,
 * crisp white Inter 700 headline, on-dark-mute subtitle, and optional 2px green CTA.
 */
const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    container: {
      position: "relative",
      backgroundColor: colors.surfaceDark,
      borderRadius: radius.sm,
      padding: spacing.lg,
      paddingTop: spacing.xl,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: colors.borderOnDark,
      overflow: "hidden",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    menuButton: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.borderOnDark,
      alignItems: "center",
      justifyContent: "center",
    },
    menuButtonPressed: {
      opacity: 0.78,
    },
    textWrap: {
      flex: 1,
      minWidth: 0,
    },
    eyebrow: {
      ...typography.utilityXs,
      color: colors.primary,
      marginBottom: spacing.xs,
    },
    title: {
      ...typography.headingXl,
      color: colors.onDark,
    },
    subtitle: {
      ...typography.bodySm,
      color: colors.onDarkMuted,
      marginTop: 2,
    },
    actionButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 10,
      paddingHorizontal: spacing.md,
      minHeight: 44,
      borderRadius: radius.sm,
      backgroundColor: colors.primary,
    },
    actionButtonPressed: {
      backgroundColor: colors.primaryPressed,
    },
    actionLabel: {
      ...typography.buttonSm,
      color: colors.onPrimary,
    },
  };
};

const ScreenHeader = ({
  title,
  subtitle,
  eyebrow,
  actionIcon,
  actionLabel,
  onAction,
  onMenuPress,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      <CornerSquare size={12} position="top-left" />
      <View style={styles.row}>
        {onMenuPress ? (
          <Pressable
            onPress={onMenuPress}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={({ pressed }) => [
              styles.menuButton,
              pressed && styles.menuButtonPressed,
            ]}
          >
            <Ionicons name="menu" size={20} color={colors.onDark} />
          </Pressable>
        ) : null}

        <View style={styles.textWrap}>
          {eyebrow ? (
            <Text style={styles.eyebrow} numberOfLines={1}>
              {eyebrow}
            </Text>
          ) : null}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        {actionIcon ? (
          <Pressable
            onPress={onAction}
            accessibilityRole="button"
            accessibilityLabel={actionLabel || title}
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
          >
            <Ionicons name={actionIcon} size={17} color={colors.onPrimary} />
            {actionLabel ? (
              <Text style={styles.actionLabel}>{actionLabel}</Text>
            ) : null}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default ScreenHeader;
