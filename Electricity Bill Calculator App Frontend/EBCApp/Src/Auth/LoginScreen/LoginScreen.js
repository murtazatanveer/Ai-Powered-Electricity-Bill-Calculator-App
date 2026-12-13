import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../../Theme";
import FormInput from "../Components/FormInput";
import AuthFeedbackBanner from "../Components/AuthFeedbackBanner";
import AuthToast from "../Components/AuthToast";
import SocialAuthRow from "../Components/SocialAuthRow";
import PrimaryButton from "../../Common/Components/PrimaryButton";
import useLoginScreen from "./Hooks/useLoginScreen";

const LOGIN_ART_LIGHT = require("./assets/Login.png");
const LOGIN_ART_DARK = require("./assets/LoginDark.png");

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xxl,
      justifyContent: "center",
    },
    contentWrap: {
      width: "100%",
      maxWidth: 440,
      alignSelf: "center",
    },
    heroSection: {
      alignItems: "center",
      marginBottom: spacing.lg,
    },
    heroImage: {
      width: "100%",
      maxWidth: 260,
      height: 168,
      marginBottom: spacing.sm,
    },
    title: {
      ...typography.headingXl,
      fontSize: 26,
      lineHeight: 32,
      color: colors.text,
      textAlign: "center",
      marginBottom: 4,
    },
    subtitle: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      maxWidth: 300,
    },
    formCard: {
      backgroundColor: isDark ? "#161616" : colors.white,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xl,
    },
    forgotRow: {
      alignItems: "flex-end",
      marginTop: -4,
      marginBottom: spacing.lg,
    },
    forgotButton: {
      paddingVertical: 4,
    },
    forgotText: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
      color: isDark ? colors.primary : colors.primaryPressed,
    },
    submitButton: {
      borderRadius: 16,
      minHeight: 52,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: spacing.xl,
    },
    footerText: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    footerLink: {
      fontFamily: fonts.bold,
      fontSize: 14,
      lineHeight: 20,
      color: isDark ? colors.primary : colors.primaryPressed,
    },
  };
};

const LoginScreen = ({ navigation }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  const {
    email,
    password,
    isLoading,
    errors,
    banner,
    isResending,
    toast,
    passwordInputRef,
    isBusy,
    isGoogleLoading,
    handleEmailChange,
    handlePasswordChange,
    handleResendVerification,
    handleLogin,
    handleForgotPassword,
    handleSignup,
    handleGoogleSignIn,
    showComingSoon,
    handleClearBanner,
    hideToast,
  } = useLoginScreen({ navigation });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrap}>
            <View style={styles.heroSection}>
              <Image
                source={isDark ? LOGIN_ART_DARK : LOGIN_ART_LIGHT}
                style={styles.heroImage}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
              <Text style={styles.title} maxFontSizeMultiplier={1.3}>
                Welcome Back
              </Text>
              <Text style={styles.subtitle} maxFontSizeMultiplier={1.35}>
                Sign in to calculate, predict, and manage your electricity bills.
              </Text>
            </View>

            <View style={styles.formCard}>
              <SocialAuthRow
                dividerLabel="Or sign in with"
                onApplePress={() => showComingSoon("Apple")}
                onGooglePress={handleGoogleSignIn}
                onFacebookPress={() => showComingSoon("Facebook")}
                isGoogleLoading={isGoogleLoading}
                disabled={isLoading}
              />

              <AuthFeedbackBanner
                type={banner.type}
                message={banner.message}
                onDismiss={banner.isUnverified ? undefined : handleClearBanner}
                actionLabel={
                  banner.isUnverified
                    ? isResending
                      ? "Sending..."
                      : "Resend verification email"
                    : undefined
                }
                onAction={
                  banner.isUnverified ? handleResendVerification : undefined
                }
                actionDisabled={isBusy}
              />

              <FormInput
                variant="auth"
                label="Email"
                value={email}
                onChangeText={handleEmailChange}
                placeholder="you@example.com"
                error={errors.email}
                keyboardType="email-address"
                textContentType="emailAddress"
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                editable={!isBusy}
              />

              <FormInput
                variant="auth"
                inputRef={passwordInputRef}
                label="Password"
                value={password}
                onChangeText={handlePasswordChange}
                placeholder="Enter your password"
                error={errors.password}
                isPassword
                textContentType="password"
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                editable={!isBusy}
              />

              <View style={styles.forgotRow}>
                <Pressable
                  onPress={handleForgotPassword}
                  disabled={isBusy}
                  accessibilityRole="link"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.forgotButton}
                >
                  <Text style={styles.forgotText} maxFontSizeMultiplier={1.3}>
                    Forgot Password?
                  </Text>
                </Pressable>
              </View>

              <PrimaryButton
                title="Sign In"
                onPress={handleLogin}
                loading={isLoading}
                disabled={isGoogleLoading}
                style={styles.submitButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText} maxFontSizeMultiplier={1.3}>
                Don't have an account?{" "}
              </Text>
              <Pressable
                onPress={handleSignup}
                disabled={isBusy}
                accessibilityRole="link"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.footerLink} maxFontSizeMultiplier={1.3}>
                  Sign Up
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AuthToast
        visible={toast.visible}
        message={toast.message}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
};

export default LoginScreen;
