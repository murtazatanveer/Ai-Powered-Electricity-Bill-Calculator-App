import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
  AccessibilityInfo,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import ErrorPopup from "../Common/Components/ErrorPopup";
import SmartRecommendationSkeleton from "./Components/SmartRecommendationSkeleton";
import MonthlyStatsCarousel from "./Components/MonthlyStatsCarousel";
import StatusRiskBanner from "./Components/StatusRiskBanner";
import BillImpactCard from "./Components/BillImpactCard";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");
const NOT_FOUND_LIGHT = require("./NotFound.png");
const NOT_FOUND_DARK = require("./NotFound-dark.png");

const TIP_CARD_WIDTH = 268;
const TIP_CARD_GAP = 12;

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 116,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
      marginBottom: spacing.md,
    },
    sectionPadded: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.lg,
    },
    heroCard: {
      borderRadius: 20,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg + 2,
    },
    heroCardPositive: {
      backgroundColor: colors.primary,
    },
    heroCardNegative: {
      backgroundColor: "#DC2626",
    },
    heroText: {
      fontFamily: fonts.bold,
      fontSize: 18,
      lineHeight: 26,
      minHeight: 52,
    },
    heroTextPositive: {
      color: colors.onPrimary,
    },
    heroTextNegative: {
      color: colors.white,
    },
    cursor: {
      fontFamily: fonts.regular,
    },
    pillRow: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    heroPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
    },
    heroPillPositive: {
      backgroundColor: "rgba(255, 255, 255, 0.35)",
      borderColor: "rgba(0, 0, 0, 0.14)",
    },
    heroPillNegative: {
      backgroundColor: "rgba(255, 255, 255, 0.18)",
      borderColor: "rgba(255, 255, 255, 0.3)",
    },
    heroPillText: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      fontVariant: ["tabular-nums"],
    },
    heroPillTextPositive: {
      color: colors.onPrimary,
    },
    heroPillTextNegative: {
      color: colors.white,
    },
    stripWrap: {
      marginBottom: spacing.lg,
    },
    stripHeader: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.sm,
    },
    sectionTitle: {
      ...typography.cardTitle,
      color: colors.text,
    },
    stripContent: {
      paddingHorizontal: spacing.lg,
      gap: TIP_CARD_GAP,
    },
    tipCard: {
      width: TIP_CARD_WIDTH,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      padding: spacing.lg,
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    tipIndex: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      color: isDark ? colors.primary : colors.primaryPressed,
      fontVariant: ["tabular-nums"],
    },
    tipText: {
      ...typography.bodySm,
      color: colors.text,
      lineHeight: 21,
    },
    impactSection: {
      paddingHorizontal: spacing.lg,
      gap: spacing.md,
    },
    emptyWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.xxl,
    },
    emptyImage: {
      width: 220,
      height: 180,
      marginBottom: spacing.lg,
    },
    emptyTitle: {
      ...typography.headingXl,
      fontSize: 22,
      lineHeight: 28,
      color: colors.text,
      textAlign: "center",
      marginBottom: spacing.xs,
    },
    emptyMessage: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
      maxWidth: 300,
    },
  };
};

const SmartRecommendationScreen = () => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  const [recommendation, setRecommendation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const hasLoadedOnceRef = useRef(false);

  const [typedHeadline, setTypedHeadline] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);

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

  const fetchRecommendation = useCallback(
    async (activeRef = { current: true }) => {
      if (!hasLoadedOnceRef.current) {
        setIsLoading(true);
      }
      setLoadError("");

      try {
        const result = await apiClient.get(API_ENDPOINTS.RECOMMENDATION.GET);

        if (!activeRef.current) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        if (result.success && result.status === 200 && result.data) {
          setRecommendation(result.data);
          hasLoadedOnceRef.current = true;
        } else if (result.status === 404) {
          setRecommendation(null);
          setLoadError(
            getDisplayMessage(
              result,
              "No intermediate reading found for this cycle.",
            ),
          );
        } else {
          showErrorPopup(
            "Request Failed",
            getDisplayMessage(
              result,
              "Could not generate recommendations. Please try again.",
            ),
          );
        }
      } catch {
        if (!activeRef.current) return;
        showErrorPopup(
          "Unexpected Error",
          "Something went wrong. Please try again.",
        );
      } finally {
        if (activeRef.current) setIsLoading(false);
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      const activeRef = { current: true };
      fetchRecommendation(activeRef);
      return () => {
        activeRef.current = false;
      };
    }, [fetchRecommendation]),
  );

  // ---------- Typewriter animation with blinking vertical cursor ----------
  const rawHeadline = recommendation?.headline || "";

  useEffect(() => {
    if (!rawHeadline) {
      setTypedHeadline("");
      setIsTyping(false);
      return undefined;
    }

    let active = true;
    let typeInterval = null;
    let blinkInterval = null;

    const startTyping = (reduceMotion) => {
      if (!active) return;

      if (reduceMotion) {
        setTypedHeadline(rawHeadline);
        setIsTyping(false);
        return;
      }

      let index = 0;
      setTypedHeadline("");
      setIsTyping(true);
      setCursorVisible(true);

      blinkInterval = setInterval(() => {
        setCursorVisible((prev) => !prev);
      }, 420);

      typeInterval = setInterval(() => {
        index += 1;
        setTypedHeadline(rawHeadline.slice(0, index));
        if (index >= rawHeadline.length) {
          clearInterval(typeInterval);
          clearInterval(blinkInterval);
          setIsTyping(false);
          setCursorVisible(false);
        }
      }, 26);
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .then(startTyping)
      .catch(() => startTyping(false));

    return () => {
      active = false;
      if (typeInterval) clearInterval(typeInterval);
      if (blinkInterval) clearInterval(blinkInterval);
    };
  }, [rawHeadline]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar />
        <SmartRecommendationSkeleton />
      </SafeAreaView>
    );
  }

  if (!recommendation) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AppTopBar />
          <View style={[styles.contentWrap, styles.emptyWrap]}>
            <Image
              source={isDark ? NOT_FOUND_DARK : NOT_FOUND_LIGHT}
              style={styles.emptyImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.3}>
              No recommendations yet
            </Text>
            <Text style={styles.emptyMessage} maxFontSizeMultiplier={1.35}>
              {loadError ||
                "Add a reading mid-cycle to unlock personalized recommendations."}
            </Text>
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
  }

  const {
    suggestions = [],
    unitsSoFar,
    daysElapsed,
    daysRemaining,
    dailyRate,
    averageDailyRate,
    projectedMonthUnits,
    historicalAverage,
    percentageVsAverage,
    currentStatus,
    nextStatus,
    nextThreshold,
    willCrossThreshold,
    billImpact,
  } = recommendation;

  const projectedRounded = Math.round(projectedMonthUnits ?? 0);
  const dailyRateRounded =
    dailyRate != null ? Number(Number(dailyRate).toFixed(1)) : 0;
  const avgDailyRateRounded =
    averageDailyRate != null ? Number(averageDailyRate).toFixed(1) : null;

  const percentage = percentageVsAverage;
  const isAboveAverage = percentage != null && percentage > 0;
  const showStatusChange = Boolean(
    willCrossThreshold && nextStatus && nextThreshold,
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Shared top bar */}
        <AppTopBar />

        {/* 2. Edge-to-edge 16:9 top illustration */}
        <View style={styles.topHeroWrap}>
          <Image
            source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
            style={{ width: windowWidth, height: heroHeight }}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        </View>

        <View style={styles.contentWrap}>
          {/* 3. Main Recommendation Card (Typewriter effect) */}
          <View style={styles.sectionPadded}>
            <View
              style={[
                styles.heroCard,
                isAboveAverage
                  ? styles.heroCardNegative
                  : styles.heroCardPositive,
              ]}
            >
              <Text
                style={[
                  styles.heroText,
                  isAboveAverage
                    ? styles.heroTextNegative
                    : styles.heroTextPositive,
                ]}
                maxFontSizeMultiplier={1.3}
              >
                {typedHeadline}
                {isTyping ? (
                  <Text style={styles.cursor}>
                    {cursorVisible ? "|" : " "}
                  </Text>
                ) : null}
              </Text>

              {currentStatus || percentage != null ? (
                <View style={styles.pillRow}>
                  {currentStatus ? (
                    <View
                      style={[
                        styles.heroPill,
                        isAboveAverage
                          ? styles.heroPillNegative
                          : styles.heroPillPositive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.heroPillText,
                          isAboveAverage
                            ? styles.heroPillTextNegative
                            : styles.heroPillTextPositive,
                        ]}
                        maxFontSizeMultiplier={1.25}
                      >
                        {currentStatus}
                      </Text>
                    </View>
                  ) : null}

                  {percentage != null ? (
                    <View
                      style={[
                        styles.heroPill,
                        isAboveAverage
                          ? styles.heroPillNegative
                          : styles.heroPillPositive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.heroPillText,
                          isAboveAverage
                            ? styles.heroPillTextNegative
                            : styles.heroPillTextPositive,
                        ]}
                        maxFontSizeMultiplier={1.25}
                      >
                        {Math.abs(percentage).toFixed(1)}%{" "}
                        {isAboveAverage ? "above average" : "below average"}
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
          </View>

          {/* 5. Horizontally scrollable recommendations list */}
          {suggestions.length > 0 ? (
            <View style={styles.stripWrap}>
              <View style={styles.stripHeader}>
                <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>
                  Recommendations
                </Text>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={TIP_CARD_WIDTH + TIP_CARD_GAP}
                snapToAlignment="start"
                contentContainerStyle={styles.stripContent}
              >
                {suggestions.map((tip, index) => (
                  <View key={`${index}-${tip}`} style={styles.tipCard}>
                    <Text style={styles.tipIndex} maxFontSizeMultiplier={1.25}>
                      {String(index + 1).padStart(2, "0")}
                    </Text>
                    <Text style={styles.tipText} maxFontSizeMultiplier={1.35}>
                      {tip}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          {/* 6. Monthly statistics infinite center-focus carousel */}
          <MonthlyStatsCarousel
            items={[
              {
                label: "This cycle",
                value: unitsSoFar ?? 0,
                unit: "units",
                tone: "primary",
              },
              {
                label: "Daily pace",
                value: dailyRateRounded,
                unit: "units/day",
                caption: avgDailyRateRounded
                  ? `Usual ${avgDailyRateRounded}/day`
                  : null,
                tone: isAboveAverage ? "error" : "primary",
              },
              {
                label: "Until next reading",
                value: daysRemaining ?? 0,
                unit: "days",
                caption: `Day ${daysElapsed ?? 0} of cycle`,
                tone: "warning",
              },
              {
                label: "Projected total",
                value: projectedRounded,
                unit: "units",
                caption: historicalAverage
                  ? `Avg ${Math.round(historicalAverage)} units`
                  : null,
                tone: isAboveAverage ? "error" : "primary",
              },
            ]}
          />

          {/* 7. Status change & bill impact */}
          {showStatusChange || billImpact ? (
            <View style={styles.impactSection}>
              {showStatusChange ? (
                <StatusRiskBanner
                  currentStatus={currentStatus}
                  nextStatus={nextStatus}
                  nextThreshold={nextThreshold}
                  projectedMonthUnits={projectedMonthUnits}
                />
              ) : null}

              {billImpact ? (
                <BillImpactCard
                  currentBillAtCurrentStatus={
                    billImpact.currentBillAtCurrentStatus
                  }
                  projectedBillAtNextStatus={
                    billImpact.projectedBillAtNextStatus
                  }
                  difference={billImpact.difference}
                />
              ) : null}
            </View>
          ) : null}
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

export default SmartRecommendationScreen;
