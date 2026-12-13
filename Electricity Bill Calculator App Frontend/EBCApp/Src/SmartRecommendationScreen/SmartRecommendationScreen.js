import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import ErrorPopup from "../Common/Components/ErrorPopup";
import useHeroDimensions from "../Common/Hooks/useHeroDimensions";
import SmartRecommendationSkeleton from "./Components/SmartRecommendationSkeleton";
import MonthlyStatsCarousel from "./Components/MonthlyStatsCarousel";
import StatusRiskBanner from "./Components/StatusRiskBanner";
import BillImpactCard from "./Components/BillImpactCard";
import useSmartRecommendationScreen from "./Hooks/useSmartRecommendationScreen";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");
const NOT_FOUND_LIGHT = require("./assets/NotFound.png");
const NOT_FOUND_DARK = require("./assets/NotFound-dark.png");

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
  const { windowWidth, heroHeight } = useHeroDimensions();

  const {
    recommendation,
    isLoading,
    loadError,
    typedHeadline,
    isTyping,
    cursorVisible,
    errorPopup,
    closeErrorPopup,
  } = useSmartRecommendationScreen();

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
