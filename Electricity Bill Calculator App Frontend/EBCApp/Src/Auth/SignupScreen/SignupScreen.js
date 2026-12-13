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
import { Ionicons } from "@expo/vector-icons";

import { useTheme, useThemedStyles } from "../../Theme";
import FormInput from "../Components/FormInput";
import AuthFeedbackBanner from "../Components/AuthFeedbackBanner";
import AuthToast from "../Components/AuthToast";
import SocialAuthRow from "../Components/SocialAuthRow";
import PrimaryButton from "../../Common/Components/PrimaryButton";
import useSignupScreen from "./Hooks/useSignupScreen";

const SIGNUP_ART_LIGHT = require("./assets/Signup.png");
const SIGNUP_ART_DARK = require("./assets/SignupDark.png");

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
      height: 162,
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
    termsRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginTop: spacing.xs,
      marginBottom: spacing.md,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: isDark ? "#4A4A4A" : "#CBD5E1",
      backgroundColor: isDark ? "#121212" : colors.white,
      alignItems: "center",
      justifyContent: "center",
      marginRight: spacing.sm + 2,
      marginTop: 1,
    },
    checkboxChecked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    checkboxError: {
      borderColor: colors.borderError,
    },
    termsText: {
      flex: 1,
      ...typography.bodySm,
      fontSize: 13,
      lineHeight: 20,
      color: colors.textMuted,
    },
    termsLink: {
      color: isDark ? colors.primary : colors.primaryPressed,
      fontFamily: fonts.bold,
    },
    errorText: {
      fontFamily: fonts.regular,
      fontSize: 12,
      lineHeight: 17,
      color: isDark ? "#FCA5A5" : "#C81E1E",
      marginTop: -6,
      marginBottom: spacing.md,
      paddingHorizontal: 2,
    },
    submitButton: {
      marginTop: spacing.xs,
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

const SignUpScreen = ({ navigation }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  const {
    fullName,
    email,
    password,
    agreeToTerms,
    isLoading,
    errors,
    banner,
    toast,
    emailInputRef,
    passwordInputRef,
    isBusy,
    isGoogleLoading,
    passwordStrength,
    handleFullNameChange,
    handleEmailChange,
    handlePasswordChange,
    handleTermsToggle,
    handleSignUp,
    handleLoginRedirect,
    handleGoogleSignIn,
    showComingSoon,
    handleClearBanner,
    hideToast,
  } = useSignupScreen({ navigation });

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
                source={isDark ? SIGNUP_ART_DARK : SIGNUP_ART_LIGHT}
                style={styles.heroImage}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
              <Text style={styles.title} maxFontSizeMultiplier={1.3}>
                Create Account
              </Text>
              <Text style={styles.subtitle} maxFontSizeMultiplier={1.35}>
                Join us to calculate, predict, and manage your electricity bills.
              </Text>
            </View>

            <View style={styles.formCard}>
              <SocialAuthRow
                dividerLabel="Or sign up with"
                onApplePress={() => showComingSoon("Apple")}
                onGooglePress={handleGoogleSignIn}
                onFacebookPress={() => showComingSoon("Facebook")}
                isGoogleLoading={isGoogleLoading}
                disabled={isLoading}
              />

              <AuthFeedbackBanner
                type={banner.type}
                message={banner.message}
                onDismiss={handleClearBanner}
              />

              <FormInput
                variant="auth"
                label="Full Name"
                value={fullName}
                onChangeText={handleFullNameChange}
                placeholder="Enter your full name"
                error={errors.fullName}
                autoCapitalize="words"
                textContentType="name"
                autoComplete="name"
                returnKeyType="next"
                onSubmitEditing={() => emailInputRef.current?.focus()}
                editable={!isBusy}
              />

              <FormInput
                variant="auth"
                inputRef={emailInputRef}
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
                placeholder="Create a strong password"
                error={errors.password}
                isPassword
                textContentType="newPassword"
                autoComplete="password-new"
                returnKeyType="done"
                onSubmitEditing={handleSignUp}
                editable={!isBusy}
                strength={passwordStrength}
              />

              <Pressable
                style={styles.termsRow}
                onPress={handleTermsToggle}
                disabled={isBusy}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: agreeToTerms, disabled: isBusy }}
                hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              >
                <View
                  style={[
                    styles.checkbox,
                    agreeToTerms && styles.checkboxChecked,
                    !agreeToTerms && errors.terms && styles.checkboxError,
                  ]}
                >
                  {agreeToTerms ? (
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color={colors.onPrimary}
                    />
                  ) : null}
                </View>
                <Text style={styles.termsText} maxFontSizeMultiplier={1.35}>
                  I agree to the{" "}
                  <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                  <Text style={styles.termsLink}>Privacy Policy</Text>
                </Text>
              </Pressable>
              {errors.terms ? (
                <Text
                  style={styles.errorText}
                  accessibilityLiveRegion="polite"
                  maxFontSizeMultiplier={1.35}
                >
                  {errors.terms}
                </Text>
              ) : null}

              <PrimaryButton
                title="Create Account"
                onPress={handleSignUp}
                loading={isLoading}
                disabled={isGoogleLoading}
                style={styles.submitButton}
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText} maxFontSizeMultiplier={1.3}>
                Already have an account?{" "}
              </Text>
              <Pressable
                onPress={handleLoginRedirect}
                disabled={isBusy}
                accessibilityRole="link"
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={styles.footerLink} maxFontSizeMultiplier={1.3}>
                  Sign In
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

export default SignUpScreen;
