import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from "../Theme/colors";
import BrandHeader from "../Common/Components/BrandHeader";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ScreenBackground from "../Common/Components/ScreenBackground";
import InfoBanner from "../Auth/Components/InfoBanner";

import useGoogleAuth from "../Config/useGoogleAuth";
import { signOutUser } from "../Config/authService";
import { getFriendlyFirebaseError } from "../Config/firebaseErrors";
import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const sanitizeFullName = (rawName) => {
  const cleaned = (rawName || "")
    .replace(/[^a-zA-Z\s'-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 2 ? cleaned : "Google User";
};

const WelcomeScreen = ({ navigation }) => {
  const bottomBarSlide = useRef(new Animated.Value(0)).current;
  const contentFade = useRef(new Animated.Value(0)).current;

  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [banner, setBanner] = useState({ type: null, message: "" });

  const { promptGoogleSignIn } = useGoogleAuth();

  useEffect(() => {
    Animated.timing(bottomBarSlide, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start();

    Animated.timing(contentFade, {
      toValue: 1,
      duration: 600,
      delay: 700,
      useNativeDriver: true,
    }).start();
  }, [bottomBarSlide, contentFade]);

  // ---------- Continue with Email ----------
  const handleContinueWithEmail = () => {
    navigation?.navigate("SignUpScreen");
  };

  // ---------- Continue with Google ----------
  const handleContinueWithGoogle = async () => {
    if (isGoogleLoading) return;

    setIsGoogleLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const result = await promptGoogleSignIn();

      if (result.cancelled) {
        return;
      }

      if (!result.success || !result.user) {
        setBanner({
          type: "error",
          message: getFriendlyFirebaseError(result.error),
        });
        return;
      }

      // Ensure email is verified before entering the app
      if (!result.user.emailVerified) {
        await signOutUser();
        setBanner({
          type: "error",
          message:
            "Your Google account email is not verified. Please verify it and try again.",
        });
        return;
      }

      // Sync user profile to Firestore (201 = created, 409 = already exists)
      const apiResult = await apiClient.post(
        API_ENDPOINTS.USER.ADD_CREDENTIALS,
        { fullName: sanitizeFullName(result.user.displayName) },
      );

      if (!apiResult.success && apiResult.status !== 409) {
        await signOutUser();
        setBanner({
          type: "error",
          message: getDisplayMessage(
            apiResult,
            "Could not complete Google sign-in. Please try again.",
          ),
        });
        return;
      }

      // Follow existing post-login navigation flow (BillDataScreen checks
      // bill data existence and redirects to DashboardScreen if already set up)
      if (navigation?.reset) {
        navigation.reset({ index: 0, routes: [{ name: "BillDataScreen" }] });
      } else if (navigation?.replace) {
        navigation.replace("BillDataScreen");
      } else {
        navigation?.navigate?.("BillDataScreen");
      }
    } catch (err) {
      setBanner({
        type: "error",
        message:
          getFriendlyFirebaseError(err) ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const translateY = bottomBarSlide.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Decorative corner circles (fade variant, subtle) */}
      <ScreenBackground />

      <View style={styles.container}>
        {/* Top Section — brand header */}
        <View style={styles.topSection}>
          <BrandHeader logoSize={180} />
        </View>

        {/* Bottom Section — CTA card */}
        <Animated.View
          style={[styles.bottomSection, { transform: [{ translateY }] }]}
        >
          <Animated.View style={[styles.welcomeCard, { opacity: contentFade }]}>
            <Text style={styles.welcomeTitle}>Welcome</Text>

            <Text style={styles.welcomeDescription}>
              Calculate your electricity bill with ease and track your energy
              usage. Get smart predictions and insights to manage your
              electricity better.
            </Text>

            <InfoBanner
              type={banner.type}
              message={banner.message}
              onHide={() => setBanner({ type: null, message: "" })}
            />

            <View style={styles.buttonStack}>
              <PrimaryButton
                title="Continue with Email"
                onPress={handleContinueWithEmail}
                iconName="mail-outline"
                variant="outline"
                disabled={isGoogleLoading}
                style={styles.welcomeButton}
              />

              <PrimaryButton
                title="Continue with Google"
                onPress={handleContinueWithGoogle}
                iconName="logo-google"
                loading={isGoogleLoading}
                style={[styles.welcomeButton, styles.googleButton]}
              />
            </View>
          </Animated.View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    overflow: "hidden",
  },
  topSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
  },
  bottomSection: {
    flex: 1.15,
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 50,
    borderTopRightRadius: 50,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.xxl,
    justifyContent: "flex-start",
    overflow: "hidden",
  },
  welcomeCard: {
    flex: 1,
    justifyContent: "center",
  },
  welcomeTitle: {
    fontSize: TYPOGRAPHY.sizes.display,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textWhite,
    marginBottom: SPACING.md,
  },
  welcomeDescription: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.white,
    opacity: 0.9,
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  buttonStack: {
    gap: SPACING.md,
  },
  welcomeButton: {
    width: "100%",
    height: 56,
    borderRadius: BORDER_RADIUS.circle,
  },
  googleButton: {
    backgroundColor: COLORS.primaryDark,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
});

export default WelcomeScreen;
