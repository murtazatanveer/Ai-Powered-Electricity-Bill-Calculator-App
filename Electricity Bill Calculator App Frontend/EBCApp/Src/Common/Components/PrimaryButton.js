import {
  Pressable,
  Text,
  View,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";

/**
 * NVIDIA Design System Button
 * Variants:
 * - "solid"         (button-primary):        #76B900 bg, #000000 ink, #5A8D00 pressed
 * - "outline"       (button-outline):        transparent bg, 2px #76B900 border, theme ink
 * - "outlineOnDark" (button-outline-on-dark):transparent bg, 1px #FFFFFF border, #FFFFFF ink
 * - "ghost"         (button-ghost-link):     transparent bg, no border, #76B900 ink, 0px radius
 * - "danger"        (destructive CTA):       #E52020 bg, #FFFFFF ink, #650B0B pressed
 */
const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    button: {
      minHeight: 48,
      paddingHorizontal: spacing.xl,
      paddingVertical: 11,
      borderRadius: radius.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    contentRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
    icon: {
      marginRight: spacing.sm,
    },
    text: {
      ...typography.buttonMd,
    },

    // solid (button-primary)
    solid: {
      backgroundColor: colors.primary,
    },
    solidPressed: {
      backgroundColor: colors.primaryPressed,
    },
    solidText: {
      color: colors.onPrimary,
    },

    // outline (button-outline)
    outline: {
      backgroundColor: colors.transparent,
      borderWidth: 2,
      borderColor: colors.primary,
      paddingHorizontal: spacing.lg,
    },
    outlinePressed: {
      backgroundColor: colors.primarySoft,
    },
    outlineText: {
      color: colors.text,
    },

    // outlineOnDark (button-outline-on-dark)
    outlineOnDark: {
      backgroundColor: colors.transparent,
      borderWidth: 1,
      borderColor: colors.onDark,
      paddingHorizontal: spacing.lg,
    },
    outlineOnDarkPressed: {
      backgroundColor: "rgba(255,255,255,0.12)",
    },
    outlineOnDarkText: {
      color: colors.onDark,
    },

    // ghost (button-ghost-link)
    ghost: {
      backgroundColor: colors.transparent,
      borderRadius: radius.none,
      minHeight: 44,
      paddingHorizontal: spacing.xs,
    },
    ghostPressed: {
      opacity: 0.72,
    },
    ghostText: {
      color: colors.primary,
    },

    // danger
    danger: {
      backgroundColor: colors.error,
    },
    dangerPressed: {
      backgroundColor: colors.errorDeep,
    },
    dangerText: {
      color: colors.white,
    },

    // disabled (button-disabled)
    disabled: {
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
    },
    disabledText: {
      color: colors.textDisabled,
    },
  };
};

const PrimaryButton = ({
  title,
  onPress,
  iconName,
  iconSize = 18,
  loading = false,
  disabled = false,
  variant = "solid", // "solid" | "outline" | "outlineOnDark" | "ghost" | "danger"
  style,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isDisabled = disabled || loading;

  const contentColor = isDisabled
    ? colors.textDisabled
    : variant === "outline"
      ? colors.text
      : variant === "outlineOnDark"
        ? colors.onDark
        : variant === "ghost"
          ? colors.primary
          : variant === "danger"
            ? colors.white
            : colors.onPrimary;

  const variantStyle = styles[variant] || styles.solid;
  const pressedStyle = styles[`${variant}Pressed`] || styles.solidPressed;
  const textStyle = styles[`${variant}Text`] || styles.solidText;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        variantStyle,
        pressed && !isDisabled && pressedStyle,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <View style={styles.contentRow}>
          {iconName ? (
            <Ionicons
              name={iconName}
              size={iconSize}
              color={contentColor}
              style={styles.icon}
            />
          ) : null}
          <Text
            style={[
              styles.text,
              textStyle,
              isDisabled && styles.disabledText,
            ]}
          >
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  );
};

export default PrimaryButton;
