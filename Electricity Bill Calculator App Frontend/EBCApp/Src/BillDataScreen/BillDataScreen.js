import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import InfoBanner from "../Auth/Components/InfoBanner";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ErrorPopup from "../Common/Components/ErrorPopup";
import EmptyState from "../Common/Components/EmptyState";

import DiscoSelector from "./Components/DiscoSelector";
import StatusSelector from "./Components/StatusSelector";
import PhaseSelector from "./Components/PhaseSelector";
import BillImagePicker from "./Components/BillImagePicker";
import DashboardSkeleton from "../Common/Components/DashboardSkeleton";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";
import { validateBillImage, imageToFormPart } from "./Utils/validateBillImage";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");

const createStyles = (theme) => {
  const { colors, spacing } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: spacing.xxl,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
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
    submitButton: {
      marginTop: spacing.lg,
      borderRadius: 16,
    },
    cycleExpiredWrap: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: spacing.lg,
    },
    noticeCard: {
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 20,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    noticeText: {
      ...theme.typography.bodySm,
      color: colors.text,
      textAlign: "center",
    },
  };
};

const BillDataScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  // Opened by the global 403 handler when a year has passed: Continue must
  // send ?oneYearPassed=true. Normal flows omit it (server defaults to false).
  const oneYearPassed = route?.params?.oneYearPassed === true;
  const notice = route?.params?.notice || "";

  // ---------- Selections ----------
  const [selectedDisco, setSelectedDisco] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [billImage, setBillImage] = useState(null);

  // ---------- UI state ----------
  const [errors, setErrors] = useState({
    disco: "",
    status: "",
    phase: "",
    image: "",
  });
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);

  // ---------- Mount-time existence check ----------
  const [isCheckingExistence, setIsCheckingExistence] = useState(true);
  const [cycleExpiredMessage, setCycleExpiredMessage] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // ---------- Error popup (backend errors only) ----------
  const [errorPopup, setErrorPopup] = useState({
    visible: false,
    title: "",
    message: "",
  });

  const showErrorPopup = (title, message) => {
    setErrorPopup({ visible: true, title, message });
  };

  const closeErrorPopup = () => {
    setErrorPopup({ visible: false, title: "", message: "" });
  };

  // ---------- On mount: check if bill data already exists ----------
  useEffect(() => {
    if (oneYearPassed) {
      setIsCheckingExistence(false);
      return undefined;
    }

    let isMounted = true;

    const checkBillDataExistence = async () => {
      try {
        const result = await apiClient.get(API_ENDPOINTS.BILL.GET_BILL_DATA);

        if (!isMounted) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        // Billing cycle expired: the global 403 handler navigates away.
        if (result.status === 403 && typeof result.oneYearPassed === "boolean") {
          return;
        }

        const hasBillData = result.success && result.status === 200;

        if (hasBillData) {
          if (navigation?.replace) {
            navigation.replace("MainTabs", {
              screen: "DashboardScreen",
              params: { billData: result.data },
            });
          } else {
            navigation?.navigate?.("MainTabs", {
              screen: "DashboardScreen",
              params: { billData: result.data },
            });
          }
          return;
        }

        setIsCheckingExistence(false);
      } catch {
        if (!isMounted) return;
        setIsCheckingExistence(false);
      }
    };

    checkBillDataExistence();

    return () => {
      isMounted = false;
    };
  }, [navigation, oneYearPassed]);

  // ---------- Clear helpers ----------
  const clearError = (field) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));

  const clearBanner = () =>
    setBanner((prev) => (prev.type ? { type: null, message: "" } : prev));

  // ---------- Handlers ----------
  const handleSelectDisco = (disco) => {
    setSelectedDisco(disco);
    clearError("disco");
    clearBanner();
  };

  const handleSelectStatus = (status) => {
    setSelectedStatus(status);
    clearError("status");
    clearBanner();
  };

  const handleSelectPhase = (phase) => {
    setSelectedPhase(phase);
    clearError("phase");
    clearBanner();
  };

  const handlePickImage = (image) => {
    setBillImage(image);
    clearError("image");
    clearBanner();
  };

  const handleRemoveImage = () => {
    setBillImage(null);
  };

  // ---------- Validation ----------
  const validate = () => {
    const next = { disco: "", status: "", phase: "", image: "" };
    if (!selectedDisco) next.disco = "Please select your DISCO";
    if (!selectedStatus) next.status = "Please select your bill status";
    if (!selectedPhase) next.phase = "Please select your meter phase";
    if (!billImage) next.image = "Please upload a bill image to continue";
    return next;
  };

  // ---------- Submit ----------
  const handleContinue = async () => {
    const nextErrors = validate();
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      setBanner({
        type: "error",
        message: "Please complete all required fields.",
      });
      return;
    }

    const imageCheck = validateBillImage(billImage);
    if (!imageCheck.valid) {
      setErrors((prev) => ({ ...prev, image: imageCheck.message }));
      setBanner({ type: "error", message: imageCheck.message });
      return;
    }

    setErrors({ disco: "", status: "", phase: "", image: "" });
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const formData = new FormData();
      formData.append("disco", selectedDisco);
      formData.append("status", selectedStatus);
      formData.append("meterPhase", selectedPhase);

      const filePart = await imageToFormPart(billImage);
      formData.append("billImage", filePart);

      const result = await apiClient.postForm(
        oneYearPassed
          ? `${API_ENDPOINTS.BILL.BILL_DATA}?oneYearPassed=true`
          : API_ENDPOINTS.BILL.BILL_DATA,
        formData,
      );

      setIsLoading(false);

      // Billing cycle expired: the global 403 handler navigates away.
      if (result.status === 403 && typeof result.oneYearPassed === "boolean") {
        return;
      }

      if (!result.success) {
        let fallback = "Something went wrong. Please try again.";

        if (result.status === 401) {
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 413) {
          fallback =
            "Image is too large for the server. Please choose a smaller file.";
        } else if (result.status === 415) {
          fallback = "Unsupported image format. Please try PNG or JPG.";
        }

        showErrorPopup("Request Failed", getDisplayMessage(result, fallback));
        return;
      }

      setBanner({
        type: "success",
        message: "Bill data saved successfully.",
      });

      redirectTimerRef.current = setTimeout(() => {
        if (navigation?.replace) {
          navigation.replace("MainTabs", { screen: "DashboardScreen" });
        } else {
          navigation?.navigate?.("MainTabs", { screen: "DashboardScreen" });
        }
      }, 1200);
    } catch {
      setIsLoading(false);
      showErrorPopup(
        "Unexpected Error",
        "Something went wrong. Please try again.",
      );
    }
  };

  if (isCheckingExistence) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <DashboardSkeleton />
      </SafeAreaView>
    );
  }

  if (cycleExpiredMessage) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar />
        <View style={styles.cycleExpiredWrap}>
          <EmptyState
            title="Billing Cycle Expired"
            message={cycleExpiredMessage}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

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
          {oneYearPassed && notice ? (
            <View style={styles.noticeCard}>
              <Text style={styles.noticeText} maxFontSizeMultiplier={1.35}>
                {notice}
              </Text>
            </View>
          ) : null}

          <View style={styles.formCard}>
            <InfoBanner
              type={banner.type}
              message={banner.message}
              onHide={() => setBanner({ type: null, message: "" })}
            />

            <DiscoSelector
              value={selectedDisco}
              onChange={handleSelectDisco}
              error={errors.disco}
            />

            <StatusSelector
              value={selectedStatus}
              onChange={handleSelectStatus}
              error={errors.status}
            />

            <PhaseSelector
              value={selectedPhase}
              onChange={handleSelectPhase}
              error={errors.phase}
            />

            <BillImagePicker
              image={billImage}
              onChange={handlePickImage}
              onRemove={handleRemoveImage}
              error={errors.image}
            />
          </View>

          <PrimaryButton
            title="Continue"
            onPress={handleContinue}
            loading={isLoading}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={closeErrorPopup}
      />
    </SafeAreaView>
  );
};

export default BillDataScreen;
