import {
  View,
  Text,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../../Theme";
import FormInput from "../Components/FormInput";
import AuthFeedbackBanner from "../Components/AuthFeedbackBanner";
import PrimaryButton from "../../Common/Components/PrimaryButton";
import HeaderWithBack from "../../Common/Components/HeaderWithBack";
import useForgotPasswordScreen from "./Hooks/useForgotPasswordScreen";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");

const INSTRUCTION_TEXT =
  "Please Enter Your Email Address To Receive a Verification Link";

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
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
      justifyContent: "space-between",
    },
    headerWrap: {
      paddingHorizontal: spacing.lg,
    },
    padded: {
      paddingHorizontal: spacing.lg,
    },
    bodyWrap: {
      flex: 1,
      justifyContent: "center",
      paddingVertical: spacing.md,
    },
    topHeroWrap: {
      width: "100%",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.canvas,
      marginBottom: spacing.lg,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 440,
      alignSelf: "center",
    },
    instruction: {
      fontFamily: fonts.medium,
      fontSize: 15,
      lineHeight: 23,
      letterSpacing: 0.1,
      color: colors.text,
      textAlign: "center",
      maxWidth: 310,
      alignSelf: "center",
      marginBottom: spacing.xl,
    },
    emailLabel: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
      color: colors.text,
      marginBottom: 6,
      paddingLeft: 4,
    },
    footerWrap: {
      width: "100%",
      maxWidth: 440,
      alignSelf: "center",
      paddingTop: spacing.lg,
    },
    sendButton: {
      borderRadius: 16,
      minHeight: 52,
    },
  };
};

const ForgotPasswordScreen = ({ navigation }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(Math.min(windowWidth, 440) * (9 / 16));
  const topHeaderPadding = Math.max(insets.top, theme.spacing.md) + theme.spacing.xs;
  const bottomScrollPadding = Math.max(insets.bottom, theme.spacing.xl) + theme.spacing.md;

  const {
    email,
    emailError,
    isLoading,
    isSent,
    banner,
    headerOpacity,
    handleEmailChange,
    handleSendReset,
    handleBack,
    handleClearBanner,
  } = useForgotPasswordScreen({ navigation });

  return (
    <SafeAreaView style={styles.safe} edges={["left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: topHeaderPadding, paddingBottom: bottomScrollPadding },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerWrap}>
            <Animated.View style={{ opacity: headerOpacity }}>
              <HeaderWithBack
                title="Forgot Password"
                subtitle="We'll send a reset link to your email."
                onBack={handleBack}
                showCornerSquare={false}
                surfaceVariant="surface"
                rounded
                reserveRightSlot={false}
              />
            </Animated.View>
          </View>

          <View style={styles.bodyWrap}>
            <View style={styles.topHeroWrap}>
              <Image
                source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
                style={{ width: windowWidth, height: heroHeight }}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            </View>

            <View style={styles.padded}>
              <View style={styles.contentWrap}>
                {!isSent ? (
                  <>
                    <Text
                      style={styles.instruction}
                      maxFontSizeMultiplier={1.35}
                    >
                      {INSTRUCTION_TEXT}
                    </Text>

                    <AuthFeedbackBanner
                      type={banner.type}
                      message={banner.message}
                      onDismiss={handleClearBanner}
                    />

                    <Text
                      style={styles.emailLabel}
                      maxFontSizeMultiplier={1.35}
                    >
                      Email
                    </Text>

                    <FormInput
                      variant="auth"
                      value={email}
                      onChangeText={handleEmailChange}
                      placeholder="you@example.com"
                      error={emailError}
                      keyboardType="email-address"
                      textContentType="emailAddress"
                      autoComplete="email"
                      returnKeyType="send"
                      onSubmitEditing={handleSendReset}
                      editable={!isLoading}
                    />
                  </>
                ) : (
                  <AuthFeedbackBanner
                    type="success"
                    message={`Verification link sent to ${email.trim()}. Check your inbox and follow the link to choose a new password.`}
                    actionLabel="Back to Login"
                    onAction={handleBack}
                  />
                )}
              </View>
            </View>
          </View>

          {!isSent ? (
            <View style={styles.padded}>
              <View style={styles.footerWrap}>
                <PrimaryButton
                  title="Send"
                  onPress={handleSendReset}
                  loading={isLoading}
                  style={styles.sendButton}
                />
              </View>
            </View>
          ) : (
            <View />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;
