import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, useThemedStyles } from "../../Theme";
import FormInput from "../Components/FormInput";
import InfoBanner from "../Components/InfoBanner";
import CornerSquare from "../../Common/Components/CornerSquare";
import PrimaryButton from "../../Common/Components/PrimaryButton";
import HeaderWithBack from "../../Common/Components/HeaderWithBack";

import { sendResetEmail } from "../../Config/authService";
import { getFriendlyFirebaseError } from "../../Config/firebaseErrors";
import apiClient, {
  getDisplayMessage,
  NETWORK_ERROR_MESSAGE,
} from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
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
      paddingTop: spacing.lg,
      paddingBottom: spacing.xl,
      justifyContent: "flex-start",
    },
    contentWrap: {
      width: "100%",
      maxWidth: 440,
      alignSelf: "center",
    },
    formCard: {
      position: "relative",
      backgroundColor: colors.surface,
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xl,
      overflow: "hidden",
    },
    submitButton: {
      marginTop: spacing.xs,
    },
    infoBlock: {
      flexDirection: "row",
      gap: spacing.md,
      padding: spacing.md,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceSoft,
      marginBottom: spacing.lg,
      borderWidth: 1,
      borderColor: colors.border,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    infoIconWrap: {
      width: 38,
      height: 38,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceDark,
      alignItems: "center",
      justifyContent: "center",
    },
    infoTextWrap: {
      flex: 1,
    },
    infoTitle: {
      ...typography.cardTitle,
      fontSize: 15,
      color: colors.text,
      marginBottom: 2,
    },
    infoText: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    stepsWrap: {
      marginTop: spacing.xl,
      paddingTop: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: spacing.sm,
    },
    stepsTitle: {
      ...typography.captionMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    stepRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    stepSquare: {
      width: 6,
      height: 6,
      borderRadius: 0,
      backgroundColor: colors.primary,
    },
    stepText: {
      ...typography.bodySm,
      color: colors.textMuted,
      flex: 1,
    },
    noteWrap: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.xs,
      marginTop: spacing.sm,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    noteText: {
      flex: 1,
      ...typography.captionSm,
      color: colors.textMuted,
    },
    successBlock: {
      alignItems: "center",
      paddingVertical: spacing.md,
    },
    successIconWrap: {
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
    successTitle: {
      ...typography.headingMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    successMessage: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      marginBottom: spacing.xl,
    },
    successEmail: {
      color: colors.primary,
      fontFamily: theme.fonts.bold,
    },
    resendButton: {
      width: "100%",
    },
  };
};

const ForgotPasswordScreen = ({ navigation }) => {
  const { theme, colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  // ---------- Form state ----------
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  // ---------- Banner state ----------
  const [banner, setBanner] = useState({ type: null, message: "" });

  // ---------- Animations ----------
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const formTranslateY = useRef(new Animated.Value(20)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0.92)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(formTranslateY, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(formOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [headerOpacity, formTranslateY, formOpacity]);

  // ---------- Validation ----------
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value.trim()) return "Email is required";
    if (!emailRegex.test(value.trim())) return "Enter a valid email address";
    return "";
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    if (emailError) setEmailError("");
    if (banner.type) setBanner({ type: null, message: "" });
  };

  // ---------- Submit ----------
  const handleSendReset = async () => {
    const localError = validateEmail(email);
    if (localError) {
      setEmailError(localError);
      setBanner({ type: "error", message: localError });
      return;
    }

    setEmailError("");
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const check = await apiClient.get(
        API_ENDPOINTS.USER.CHECK_EMAIL(email.trim()),
      );

      if (check.status === 0) {
        setIsLoading(false);
        setBanner({ type: "error", message: NETWORK_ERROR_MESSAGE });
        return;
      }

      if (check.status === 500) {
        setIsLoading(false);
        setBanner({
          type: "error",
          message: getDisplayMessage(
            check,
            "Something went wrong on our end. Please try again.",
          ),
        });
        return;
      }

      if (check.status === 404) {
        setIsLoading(false);
        setEmailError("No account found with this email");
        setBanner({
          type: "error",
          message: getDisplayMessage(
            check,
            "No account found with this email. Please sign up first.",
          ),
        });
        return;
      }

      if (!check.success || check.status !== 200) {
        setIsLoading(false);
        setBanner({
          type: "error",
          message: getDisplayMessage(check, "Could not verify your email."),
        });
        return;
      }

      const result = await sendResetEmail(email);

      if (!result.success) {
        setIsLoading(false);
        setBanner({
          type: "error",
          message: getFriendlyFirebaseError(result.error),
        });
        return;
      }

      setBanner({
        type: "success",
        message:
          "Reset link sent! Check your inbox and follow the link within 1 hour.",
      });
      setIsSent(true);

      successScale.setValue(0.92);
      successOpacity.setValue(0);
      Animated.parallel([
        Animated.spring(successScale, {
          toValue: 1,
          useNativeDriver: true,
          damping: 16,
          stiffness: 180,
        }),
        Animated.timing(successOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err) {
      setBanner({
        type: "error",
        message:
          getFriendlyFirebaseError(err) ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = () => {
    setIsSent(false);
    setBanner({ type: null, message: "" });
    successOpacity.setValue(0);
    successScale.setValue(0.92);
  };

  const handleBack = () => {
    if (navigation?.goBack) navigation.goBack();
    else navigation?.navigate?.("LoginScreen");
  };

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
            <Animated.View style={{ opacity: headerOpacity }}>
              <HeaderWithBack
                title="Forgot Password"
                subtitle="We'll send a reset link to your email."
                onBack={handleBack}
              />
            </Animated.View>

            <Animated.View
              style={[
                styles.formCard,
                {
                  opacity: formOpacity,
                  transform: [{ translateY: formTranslateY }],
                },
              ]}
            >
              <CornerSquare size={12} position="top-left" />

              <InfoBanner
                type={banner.type}
                message={banner.message}
                onHide={() => setBanner({ type: null, message: "" })}
              />

              {!isSent ? (
                <>
                  <View style={styles.infoBlock}>
                    <View style={styles.infoIconWrap}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color={colors.primary}
                      />
                    </View>
                    <View style={styles.infoTextWrap}>
                      <Text style={styles.infoTitle}>Reset your password</Text>
                      <Text style={styles.infoText}>
                        Enter the email linked to your account. We'll send you a
                        secure link to choose a new password. Your current
                        password stays active until you complete the reset.
                      </Text>
                    </View>
                  </View>

                  <FormInput
                    label="Email"
                    value={email}
                    onChangeText={handleEmailChange}
                    placeholder="you@example.com"
                    iconName="mail-outline"
                    error={emailError}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isLoading}
                  />

                  <PrimaryButton
                    title="Send Reset Link"
                    onPress={handleSendReset}
                    iconName="paper-plane-outline"
                    loading={isLoading}
                    style={styles.submitButton}
                  />

                  <View style={styles.stepsWrap}>
                    <Text style={styles.stepsTitle}>How it works</Text>

                    <View style={styles.stepRow}>
                      <View style={styles.stepSquare} />
                      <Text style={styles.stepText}>
                        Check your inbox for our email
                      </Text>
                    </View>
                    <View style={styles.stepRow}>
                      <View style={styles.stepSquare} />
                      <Text style={styles.stepText}>
                        Tap the link to open the reset page
                      </Text>
                    </View>
                    <View style={styles.stepRow}>
                      <View style={styles.stepSquare} />
                      <Text style={styles.stepText}>
                        Choose a new password and sign in
                      </Text>
                    </View>

                    <View style={styles.noteWrap}>
                      <Ionicons
                        name="information-circle-outline"
                        size={14}
                        color={colors.textSubtle}
                      />
                      <Text style={styles.noteText}>
                        Didn't get the email? Check your spam folder, or try
                        again in a minute. The reset link expires in 1 hour.
                      </Text>
                    </View>
                  </View>
                </>
              ) : (
                <Animated.View
                  style={[
                    styles.successBlock,
                    {
                      opacity: successOpacity,
                      transform: [{ scale: successScale }],
                    },
                  ]}
                >
                  <View style={styles.successIconWrap}>
                    <Ionicons
                      name="mail-open-outline"
                      size={32}
                      color={colors.primary}
                    />
                  </View>

                  <Text style={styles.successTitle}>Check your inbox</Text>
                  <Text style={styles.successMessage}>
                    We've sent a password reset link to{" "}
                    <Text style={styles.successEmail}>{email.trim()}</Text>.
                    {"\n\n"}
                    Follow the link and change your password. Link is valid for
                    1 hour. Check your email inbox.
                  </Text>

                  <PrimaryButton
                    title="Send to a different email"
                    onPress={handleResend}
                    iconName="refresh-outline"
                    variant="outline"
                    style={styles.resendButton}
                  />
                </Animated.View>
              )}
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;
