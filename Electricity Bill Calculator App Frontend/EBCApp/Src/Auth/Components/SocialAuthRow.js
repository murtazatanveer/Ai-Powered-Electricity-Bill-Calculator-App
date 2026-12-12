import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";
import {
  AppleLogoIcon,
  GoogleLogoIcon,
  FacebookLogoIcon,
} from "../../WelcomeScreen/Components/AuthBrandIcons";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography } = theme;
  return {
    wrapper: {
      marginBottom: spacing.lg,
    },
    row: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: spacing.lg,
      marginBottom: spacing.lg,
    },
    socialButton: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: isDark ? "#222222" : colors.white,
      borderWidth: 1,
      borderColor: isDark ? "#383838" : "#E2E4E8",
    },
    socialButtonPressed: {
      backgroundColor: isDark ? "#2E2E2E" : "#F3F4F6",
      transform: [{ scale: 0.96 }],
    },
    socialButtonDisabled: {
      opacity: 0.6,
    },
    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: isDark ? "#2E2E2E" : "#E5E7EB",
    },
    dividerText: {
      ...typography.bodySm,
      fontSize: 13,
      color: colors.textMuted,
    },
  };
};

const SocialAuthRow = ({
  dividerLabel = "Or sign in with",
  onApplePress,
  onGooglePress,
  onFacebookPress,
  isGoogleLoading = false,
  disabled = false,
}) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const isDisabled = disabled || isGoogleLoading;

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Pressable
          onPress={onApplePress}
          disabled={isDisabled}
          accessibilityRole="button"
          accessibilityLabel="Continue with Apple"
          accessibilityState={{ disabled: isDisabled }}
          style={({ pressed }) => [
            styles.socialButton,
            pressed && !isDisabled && styles.socialButtonPressed,
            isDisabled && styles.socialButtonDisabled,
          ]}
        >
          <AppleLogoIcon size={22} color={isDark ? colors.white : colors.black} />
        </Pressable>

        <Pressable
          onPress={onGooglePress}
          disabled={isDisabled}
          accessibilityRole="button"
          accessibilityLabel="Continue with Google"
          accessibilityState={{ disabled: isDisabled, busy: isGoogleLoading }}
          style={({ pressed }) => [
            styles.socialButton,
            pressed && !isDisabled && styles.socialButtonPressed,
            isDisabled && styles.socialButtonDisabled,
          ]}
        >
          {isGoogleLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <GoogleLogoIcon size={22} />
          )}
        </Pressable>

        <Pressable
          onPress={onFacebookPress}
          disabled={isDisabled}
          accessibilityRole="button"
          accessibilityLabel="Continue with Facebook"
          accessibilityState={{ disabled: isDisabled }}
          style={({ pressed }) => [
            styles.socialButton,
            pressed && !isDisabled && styles.socialButtonPressed,
            isDisabled && styles.socialButtonDisabled,
          ]}
        >
          <FacebookLogoIcon size={22} />
        </Pressable>
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText} maxFontSizeMultiplier={1.3}>
          {dividerLabel}
        </Text>
        <View style={styles.dividerLine} />
      </View>
    </View>
  );
};

export default SocialAuthRow;
