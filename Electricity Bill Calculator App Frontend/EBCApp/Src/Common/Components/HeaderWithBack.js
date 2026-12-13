import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import CornerSquare from "./CornerSquare";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    bar: {
      position: "relative",
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      backgroundColor: colors.surfaceDark,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.borderOnDark,
      padding: spacing.md,
      marginBottom: spacing.lg,
      overflow: "hidden",
    },
    barSurface: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    barRounded: {
      borderRadius: 18,
    },
    iconButton: {
      width: 44,
      height: 44,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.borderOnDark,
    },
    iconButtonSurface: {
      backgroundColor: colors.surfaceSoft,
      borderColor: colors.border,
    },
    iconButtonRounded: {
      borderRadius: 12,
    },
    iconButtonPressed: {
      borderColor: colors.primary,
    },
    textWrap: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      ...typography.headingMd,
      color: colors.onDark,
    },
    titleSurface: {
      color: colors.text,
    },
    subtitle: {
      ...typography.captionSm,
      color: colors.onDarkMuted,
      marginTop: 2,
    },
    subtitleSurface: {
      color: colors.textMuted,
    },
    rightPlaceholder: {
      width: 44,
      height: 44,
    },
  };
};

const HeaderWithBack = ({
  title,
  subtitle,
  onBack,
  rightIcon,
  onRightPress,
  showCornerSquare = true,
  surfaceVariant = "dark",
  rounded = false,
  reserveRightSlot = true,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isSurface = surfaceVariant === "surface";

  return (
    <View
      style={[
        styles.bar,
        isSurface && styles.barSurface,
        rounded && styles.barRounded,
      ]}
    >
      {showCornerSquare ? <CornerSquare size={10} position="top-right" /> : null}
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={({ pressed }) => [
          styles.iconButton,
          isSurface && styles.iconButtonSurface,
          rounded && styles.iconButtonRounded,
          pressed && styles.iconButtonPressed,
        ]}
      >
        <Ionicons
          name="arrow-back"
          size={20}
          color={isSurface ? colors.text : colors.onDark}
        />
      </Pressable>

      <View style={styles.textWrap}>
        <Text
          style={[styles.title, isSurface && styles.titleSurface]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[styles.subtitle, isSurface && styles.subtitleSurface]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {rightIcon ? (
        <Pressable
          onPress={onRightPress}
          accessibilityRole="button"
          accessibilityLabel="Header action"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [
            styles.iconButton,
            isSurface && styles.iconButtonSurface,
            rounded && styles.iconButtonRounded,
            pressed && styles.iconButtonPressed,
          ]}
        >
          <Ionicons name={rightIcon} size={20} color={colors.primary} />
        </Pressable>
      ) : reserveRightSlot ? (
        <View style={styles.rightPlaceholder} />
      ) : null}
    </View>
  );
};

export default HeaderWithBack;
