import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StatusBar,
  Animated,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useTheme, useThemedStyles } from "../Theme";
import BrandHeader from "../Common/Components/BrandHeader";
import InfoBanner from "../Auth/Components/InfoBanner";
import { EmailLogoIcon, GoogleLogoIcon } from "./Components/AuthBrandIcons";
import useWelcomeScreen from "./Hooks/useWelcomeScreen";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
  return {
    safeArea: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    container: {
      flex: 1,
      backgroundColor: colors.canvas,
      overflow: "hidden",
    },
    topSection: {
      flex: 1,
      backgroundColor: colors.canvas,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.lg,
    },
    bottomSection: {
      backgroundColor: colors.primary,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      justifyContent: "center",
      overflow: "hidden",
    },
    welcomeCard: {
      width: "100%",
      maxWidth: 460,
      alignSelf: "center",
    },
    welcomeTitle: {
      ...typography.displayLg,
      color: colors.onPrimary,
      marginBottom: spacing.sm,
    },
    welcomeDescription: {
      ...typography.bodyMd,
      color: colors.onPrimary,
      opacity: 0.86,
      marginBottom: spacing.xl,
    },
    buttonStack: {
      gap: spacing.md,
    },
    ctaButton: {
      width: "100%",
      minHeight: 52,
      borderRadius: 16,
      paddingHorizontal: spacing.lg,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm + 2,
      backgroundColor: colors.white,
    },
    ctaButtonPressed: {
      backgroundColor: "#F2F2F2",
      transform: [{ scale: 0.985 }],
    },
    ctaButtonText: {
      ...typography.buttonMd,
      color: colors.black,
    },
    buttonDisabled: {
      opacity: 0.65,
    },
  };
};

const WelcomeScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { theme, colors, isDark, spacing } = useTheme();
  const styles = useThemedStyles(createStyles);

  const {
    bottomBarSlide,
    contentFade,
    banner,
    isGoogleLoading,
    handleContinueWithGoogle,
    handleContinueWithEmail,
    hideBanner,
  } = useWelcomeScreen({ navigation });

  const translateY = bottomBarSlide.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0],
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <View style={styles.container}>
        {/* Top theme-aware brand section */}
        <View style={styles.topSection}>
          <BrandHeader logoSize={195} onDark={isDark} />
        </View>

        {/* Bottom floating green Welcome card */}
        <Animated.View
          style={[
            styles.bottomSection,
            {
              paddingBottom: Math.max(insets.bottom, spacing.lg) + spacing.lg,
              transform: [{ translateY }],
            },
          ]}
        >
          <Animated.View style={[styles.welcomeCard, { opacity: contentFade }]}>
            <Text style={styles.welcomeTitle}>Welcome</Text>

            <Text style={styles.welcomeDescription}>
              Calculate your electricity bill, track monthly units, and plan
              ahead with tariff recommendations.
            </Text>

            <InfoBanner
              type={banner.type}
              message={banner.message}
              onHide={hideBanner}
            />

            <View style={styles.buttonStack}>
              <Pressable
                onPress={handleContinueWithEmail}
                disabled={isGoogleLoading}
                accessibilityRole="button"
                accessibilityLabel="Continue with Email"
                accessibilityState={{ disabled: isGoogleLoading }}
                style={({ pressed }) => [
                  styles.ctaButton,
                  pressed && !isGoogleLoading && styles.ctaButtonPressed,
                  isGoogleLoading && styles.buttonDisabled,
                ]}
              >
                <EmailLogoIcon size={20} />
                <Text
                  style={styles.ctaButtonText}
                  maxFontSizeMultiplier={1.35}
                >
                  Continue with Email
                </Text>
              </Pressable>

              <Pressable
                onPress={handleContinueWithGoogle}
                disabled={isGoogleLoading}
                accessibilityRole="button"
                accessibilityLabel="Continue with Google"
                accessibilityState={{
                  disabled: isGoogleLoading,
                  busy: isGoogleLoading,
                }}
                style={({ pressed }) => [
                  styles.ctaButton,
                  pressed && !isGoogleLoading && styles.ctaButtonPressed,
                  isGoogleLoading && styles.buttonDisabled,
                ]}
              >
                {isGoogleLoading ? (
                  <ActivityIndicator color={colors.black} />
                ) : (
                  <>
                    <GoogleLogoIcon size={20} />
                    <Text
                      style={styles.ctaButtonText}
                      maxFontSizeMultiplier={1.35}
                    >
                      Continue with Google
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

export default WelcomeScreen;
