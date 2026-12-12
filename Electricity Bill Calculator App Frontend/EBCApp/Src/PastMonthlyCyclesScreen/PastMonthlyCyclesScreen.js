import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  BackHandler,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ErrorPopup from "../Common/Components/ErrorPopup";
import FormInput from "../Auth/Components/FormInput";
import InfoBanner from "../Auth/Components/InfoBanner";
import BillImagePicker from "../BillDataScreen/Components/BillImagePicker";
import {
  validateBillImage,
  imageToFormPart,
} from "../BillDataScreen/Utils/validateBillImage";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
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
      paddingBottom: spacing.xxl,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginBottom: spacing.md,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 460,
      alignSelf: "center",
      paddingHorizontal: spacing.lg,
    },
    formCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xl,
    },
    title: {
      ...typography.headingMd,
      color: colors.text,
      textAlign: "center",
      marginBottom: spacing.xs,
    },
    notice: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      marginBottom: spacing.sm,
    },
    hint: {
      ...typography.captionSm,
      color: colors.textMuted,
      textAlign: "center",
      marginBottom: spacing.lg,
    },
    fieldLocked: {
      opacity: 0.45,
    },
    orRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      marginVertical: spacing.md,
    },
    orLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    orText: {
      ...typography.captionMd,
      color: colors.textMuted,
    },
    submitButton: {
      marginTop: spacing.lg,
      borderRadius: 16,
    },
  };
};

const hasText = (value) => typeof value === "string" && value.trim() !== "";

const PastMonthlyCyclesScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  const requiredMonths = Array.isArray(route?.params?.requiredMonths)
    ? route.params.requiredMonths
    : [];
  const notice = route?.params?.notice || "";

  const [readings, setReadings] = useState({});
  const [billImage, setBillImage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [imageError, setImageError] = useState("");
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errorPopup, setErrorPopup] = useState({
    visible: false,
    title: "",
    message: "",
  });

  const redirectTimerRef = useRef(null);

  const hasManualInput = requiredMonths.some((m) => hasText(readings[m]));
  const hasImage = !!billImage;

  // No back path: swallow the Android hardware back button on this screen.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const clearBanner = () =>
    setBanner((prev) => (prev.type ? { type: null, message: "" } : prev));

  const handleChangeReading = (month, text) => {
    setReadings((prev) => ({ ...prev, [month]: text.replace(/[^0-9]/g, "") }));
    setFieldErrors((prev) => (prev[month] ? { ...prev, [month]: "" } : prev));
    clearBanner();
  };

  const handlePickImage = (image) => {
    setBillImage(image);
    setImageError("");
    clearBanner();
  };

  const showError = (title, message) =>
    setErrorPopup({ visible: true, title, message });

  const validateManual = () => {
    const next = {};
    let previous = null;
    requiredMonths.forEach((month) => {
      const raw = readings[month];
      if (!hasText(raw)) {
        next[month] = `Enter the meter reading for ${month}`;
        return;
      }
      const value = Number(raw);
      if (!Number.isInteger(value) || value < 0) {
        next[month] = "Enter a valid whole number";
        return;
      }
      if (previous !== null && value < previous) {
        next[month] = "Cannot be lower than the previous month's reading";
        return;
      }
      previous = value;
    });
    return next;
  };

  const handleSubmit = async () => {
    if (isLoading) return;

    if (!hasImage && !hasManualInput) {
      setBanner({
        type: "error",
        message:
          "Enter the meter reading for each month or upload your recent bill image.",
      });
      return;
    }

    if (hasImage) {
      const check = validateBillImage(billImage);
      if (!check.valid) {
        setImageError(check.message);
        setBanner({ type: "error", message: check.message });
        return;
      }
    } else {
      const errors = validateManual();
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        setBanner({
          type: "error",
          message: "Please fix the highlighted fields.",
        });
        return;
      }
    }

    setFieldErrors({});
    setImageError("");
    setBanner({ type: null, message: "" });
    setIsLoading(true);

    try {
      let result;
      if (hasImage) {
        const formData = new FormData();
        formData.append("billImage", await imageToFormPart(billImage));
        result = await apiClient.postForm(
          API_ENDPOINTS.BILL.MONTH_CYCLE_IMAGE,
          formData,
        );
      } else {
        const entries = requiredMonths.map((month) => ({
          month,
          units: Number(readings[month]),
        }));
        result = await apiClient.post(
          API_ENDPOINTS.BILL.MONTH_CYCLE_MANUAL,
          entries,
        );
      }

      setIsLoading(false);

      if (!result.success) {
        // Billing cycle expired for a year: the global 403 handler navigates.
        if (result.status === 403 && typeof result.oneYearPassed === "boolean") {
          return;
        }

        let title = "Request Failed";
        let fallback = "Something went wrong. Please try again.";
        if (result.status === 401) {
          title = "Session Expired";
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 409) {
          title = "Already Up To Date";
        } else if (result.status === 413) {
          fallback =
            "Image is too large for the server. Please choose a smaller file.";
        } else if (result.status === 415) {
          fallback = "Unsupported image format. Please try PNG or JPG.";
        } else if (result.status === 422) {
          title = "Invalid Details";
          fallback = "Please review your entries and try again.";
        } else if (result.status === 0) {
          title = "Network Error";
        }
        showError(title, getDisplayMessage(result, fallback));
        return;
      }

      setBanner({
        type: "success",
        message: getDisplayMessage(
          result,
          "Thanks! Your billing history is now up to date.",
        ),
      });

      redirectTimerRef.current = setTimeout(() => {
        navigation?.reset?.({
          index: 0,
          routes: [{ name: "MainTabs", params: { screen: "DashboardScreen" } }],
        });
      }, 1000);
    } catch {
      setIsLoading(false);
      showError("Unexpected Error", "Something went wrong. Please try again.");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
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
          <AppTopBar />

          <View style={styles.topHeroWrap}>
            <Image
              source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
              style={{ width: windowWidth, height: heroHeight }}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
          </View>

          <View style={styles.contentWrap}>
            <View style={styles.formCard}>
              <Text style={styles.title} maxFontSizeMultiplier={1.3}>
                Missing Monthly Readings
              </Text>
              {notice ? (
                <Text style={styles.notice} maxFontSizeMultiplier={1.35}>
                  {notice}
                </Text>
              ) : null}
              <Text style={styles.hint} maxFontSizeMultiplier={1.35}>
                Enter the number shown on your meter at the end of each month,
                not the units used that month.
              </Text>

              <InfoBanner
                type={banner.type}
                message={banner.message}
                onHide={() => setBanner({ type: null, message: "" })}
              />

              {requiredMonths.map((month) => (
                <View key={month} style={hasImage ? styles.fieldLocked : null}>
                  <FormInput
                    label={`Meter reading at the end of ${month}`}
                    value={readings[month] || ""}
                    onChangeText={(text) => handleChangeReading(month, text)}
                    placeholder="e.g. 12450"
                    error={fieldErrors[month]}
                    keyboardType="number-pad"
                    editable={!isLoading && !hasImage}
                  />
                </View>
              ))}

              <View style={styles.orRow}>
                <View style={styles.orLine} />
                <Text style={styles.orText} maxFontSizeMultiplier={1.3}>
                  OR
                </Text>
                <View style={styles.orLine} />
              </View>

              <BillImagePicker
                label="Recent Bill Image"
                required={false}
                image={billImage}
                onChange={handlePickImage}
                onRemove={() => setBillImage(null)}
                error={imageError}
                disabled={isLoading || hasManualInput}
              />
            </View>

            <PrimaryButton
              title="Submit Monthly Readings"
              onPress={handleSubmit}
              loading={isLoading}
              style={styles.submitButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={() => setErrorPopup({ visible: false, title: "", message: "" })}
      />
    </SafeAreaView>
  );
};

export default PastMonthlyCyclesScreen;
