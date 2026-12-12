import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ActivityIndicator,
  ScrollView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import InfoBanner from "../Auth/Components/InfoBanner";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ErrorPopup from "../Common/Components/ErrorPopup";

import { APPLIANCE_FIELDS } from "./Data/applianceFields";
import ApplianceDropdownField from "./Components/ApplianceDropdownField";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");
const NOT_FOUND_LIGHT = require("../SmartRecommendationScreen/NotFound.png");
const NOT_FOUND_DARK = require("../SmartRecommendationScreen/NotFound-dark.png");

const mapResponseToSelections = (data) => {
  if (!data || typeof data !== "object") return {};
  const mapped = {};
  for (const field of APPLIANCE_FIELDS) {
    const raw = data[field.key];
    if (raw === undefined || raw === null) continue;
    const match = field.options.find((opt) => {
      if (opt.value === raw) return true;
      if (typeof opt.value === "number" && typeof raw === "number") {
        return Number(opt.value) === Number(raw);
      }
      return String(opt.value) === String(raw);
    });
    if (match) {
      mapped[field.key] = match;
    }
  }
  return mapped;
};

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 120,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
      marginBottom: 0,
    },
    contentWrap: {
      width: "100%",
    },
    formCard: {
      width: "100%",
      backgroundColor: colors.surface,
      borderRadius: 0,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    headerWrap: {
      alignItems: "center",
      marginBottom: spacing.lg,
      gap: spacing.xs,
    },
    sectionTitle: {
      ...typography.headingMd,
      color: colors.text,
      textAlign: "center",
    },
    progressPill: {
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
    },
    progressText: {
      ...typography.captionXs,
      color: colors.primary,
    },
    sectionSubtitle: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
    },
    buttonWrap: {
      paddingHorizontal: spacing.lg,
    },
    submitButton: {
      marginTop: spacing.lg,
      borderRadius: 16,
    },
    centerState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      paddingBottom: 120,
    },
    notFoundImage: {
      width: 220,
      height: 180,
      marginBottom: spacing.lg,
    },
    notFoundMessage: {
      ...typography.bodyMd,
      color: colors.textMuted,
      textAlign: "center",
      maxWidth: 300,
      marginBottom: spacing.lg,
    },
    smallAddButton: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm + 2,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    smallAddButtonPressed: {
      opacity: 0.85,
    },
    smallAddButtonText: {
      ...typography.buttonSm,
      color: colors.onPrimary,
    },
  };
};

const ModelInputsScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  const requestedMode = route?.params?.mode || "create";
  const returnTo = route?.params?.returnTo || null;
  const triggerAt = route?.params?.triggerAt || 0;

  const [activeMode, setActiveMode] = useState(requestedMode);
  const [isFetchingExisting, setIsFetchingExisting] = useState(
    requestedMode === "update",
  );
  const [isNotFound, setIsNotFound] = useState(false);

  const [selections, setSelections] = useState({});
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errorPopup, setErrorPopup] = useState({
    visible: false,
    title: "",
    message: "",
  });

  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setBanner({ type: null, message: "" });

      if (requestedMode !== "update") {
        setActiveMode("create");
        setIsNotFound(false);
        setIsFetchingExisting(false);
        setSelections({});
        return () => {
          isActive = false;
        };
      }

      setActiveMode("update");
      setIsNotFound(false);
      setIsFetchingExisting(true);

      (async () => {
        try {
          const result = await apiClient.get(API_ENDPOINTS.MODEL_INPUT.GET);
          if (!isActive) return;

          if (result.status === 404) {
            setIsNotFound(true);
            setSelections({});
            return;
          }

          if (result.success && result.data) {
            setSelections(mapResponseToSelections(result.data));
            setIsNotFound(false);
            return;
          }

          setErrorPopup({
            visible: true,
            title: "Could Not Load Details",
            message: getDisplayMessage(
              result,
              "Unable to load your saved home appliance details right now.",
            ),
          });
        } catch {
          if (!isActive) return;
          setErrorPopup({
            visible: true,
            title: "Network Error",
            message: "Unable to load your saved home appliance details.",
          });
        } finally {
          if (isActive) setIsFetchingExisting(false);
        }
      })();

      return () => {
        isActive = false;
      };
    }, [requestedMode, triggerAt]),
  );

  const totalFields = APPLIANCE_FIELDS.length;
  const completedCount = APPLIANCE_FIELDS.reduce(
    (count, field) => (selections[field.key] ? count + 1 : count),
    0,
  );
  const allCompleted = completedCount === totalFields;

  const handleSelect = (fieldKey, option) => {
    setSelections((prev) => ({ ...prev, [fieldKey]: option }));
    if (banner.type) setBanner({ type: null, message: "" });
  };

  const handleStartAddFromNotFound = () => {
    setIsNotFound(false);
    setActiveMode("create");
    setSelections({});
    setBanner({ type: null, message: "" });
  };

  const handleSubmit = async () => {
    if (!allCompleted || isLoading) return;

    const payload = {};
    for (const field of APPLIANCE_FIELDS) {
      payload[field.key] = selections[field.key].value;
    }

    const isUpdate = activeMode === "update";
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const result = isUpdate
        ? await apiClient.put(API_ENDPOINTS.MODEL_INPUT.UPDATE, payload)
        : await apiClient.post(API_ENDPOINTS.MODEL_INPUT.SET, payload);

      setIsLoading(false);

      if (!result.success) {
        let title = isUpdate
          ? "Could Not Update Details"
          : "Could Not Save Details";
        let fallback = "Something went wrong. Please try again.";

        if (result.status === 401) {
          title = "Session Expired";
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 409) {
          title = "Already Saved";
          fallback = "Your home appliance details are already saved.";
        } else if (result.status === 422) {
          title = "Invalid Details";
          fallback = "Please review your selections and try again.";
        } else if (result.status === 0) {
          title = "Network Error";
        }

        setErrorPopup({
          visible: true,
          title,
          message: getDisplayMessage(result, fallback),
        });
        return;
      }

      navigation?.navigate?.("BillPredictionScreen", {
        refreshAt: Date.now(),
      });
    } catch {
      setIsLoading(false);
      setErrorPopup({
        visible: true,
        title: "Unexpected Error",
        message: "Something went wrong. Please try again.",
      });
    }
  };

  const submitLabel =
    activeMode === "update"
      ? "Update Home Appliances"
      : "Add Home Appliances";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      {isFetchingExisting ? (
        <View style={styles.safe}>
          <AppTopBar />
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        </View>
      ) : isNotFound ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <AppTopBar />
          <View style={styles.centerState}>
            <Image
              source={isDark ? NOT_FOUND_DARK : NOT_FOUND_LIGHT}
              style={styles.notFoundImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.notFoundMessage} maxFontSizeMultiplier={1.35}>
              Please enter your Home Appliances Details first.
            </Text>
            <Pressable
              onPress={handleStartAddFromNotFound}
              accessibilityRole="button"
              accessibilityLabel="Add Home Appliances"
              style={({ pressed }) => [
                styles.smallAddButton,
                pressed && styles.smallAddButtonPressed,
              ]}
            >
              <Text
                style={styles.smallAddButtonText}
                maxFontSizeMultiplier={1.25}
              >
                Add Home Appliances
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Portion 1: App Top Bar */}
          <AppTopBar />

          {/* Portion 2: Theme-Aware 16:9 Top Image */}
          <View style={styles.topHeroWrap}>
            <Image
              source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
              style={{ width: windowWidth, height: heroHeight }}
              resizeMode="cover"
              accessibilityLabel="Home appliances illustration"
            />
          </View>

          <View style={styles.contentWrap}>
            {/* Portion 3: Home Appliances Details Input Section */}
            <View style={styles.formCard}>
              <View style={styles.headerWrap}>
                <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>
                  Home Appliances Details
                </Text>
                <Text
                  style={styles.sectionSubtitle}
                  maxFontSizeMultiplier={1.35}
                >
                  Select all household and appliance details below.
                </Text>
                <View style={styles.progressPill}>
                  <Text
                    style={styles.progressText}
                    maxFontSizeMultiplier={1.25}
                  >
                    {completedCount}/{totalFields}
                  </Text>
                </View>
              </View>

              <InfoBanner
                type={banner.type}
                message={banner.message}
                onHide={() => setBanner({ type: null, message: "" })}
              />

              {APPLIANCE_FIELDS.map((field) => (
                <ApplianceDropdownField
                  key={field.key}
                  field={field}
                  selectedOption={selections[field.key] || null}
                  onSelect={handleSelect}
                />
              ))}
            </View>

            {/* Portion 4: Add / Update Home Appliances Button */}
            <View style={styles.buttonWrap}>
              <PrimaryButton
                title={submitLabel}
                onPress={handleSubmit}
                loading={isLoading}
                disabled={!allCompleted}
                style={styles.submitButton}
              />
            </View>
          </View>
        </ScrollView>
      )}

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={() => setErrorPopup({ visible: false, title: "", message: "" })}
      />
    </SafeAreaView>
  );
};

export default ModelInputsScreen;
