import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import EmptyState from "../Common/Components/EmptyState";
import DashboardSkeleton from "../Common/Components/DashboardSkeleton";

import ConsumerInfoCard from "./Components/ConsumerInfoCard";
import QuickStatGrid from "./Components/QuickStatGrid";
import UnitsBarChart from "./Components/UnitsBarChart";
import ElasticRibbonOverlay from "./Components/ElasticRibbonOverlay";

import { formatCurrency } from "../ReadingsScreen/Utils/formatMonthYear";
import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");

const FEATURE_CARDS = [
  {
    id: "calculate",
    label: "Calculate Your Bill",
    route: "BillCalculationScreen",
    lightImage: require("./Image 1.png"),
    darkImage: require("./Image 1-dark.png"),
  },
  {
    id: "manage",
    label: "Manage Your Bills",
    route: "ReadingsScreen",
    lightImage: require("./Image 2.png"),
    darkImage: require("./Image 2-dark.png"),
  },
  {
    id: "predict",
    label: "Predict Your Bills",
    route: "SmartRecommendationScreen",
    lightImage: require("./Image 3.png"),
    darkImage: require("./Image 3-dark.png"),
  },
];

const FEATURE_CARD_WIDTH = 268;
const FEATURE_CARD_GAP = 12;

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography } = theme;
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
      marginBottom: spacing.md,
    },
    sectionPaddedLast: {
      paddingHorizontal: spacing.lg,
    },
    consumerCardGap: {
      marginBottom: spacing.md,
    },
    featureStripWrap: {
      marginBottom: spacing.lg,
    },
    featureStripContent: {
      paddingHorizontal: spacing.lg,
      gap: FEATURE_CARD_GAP,
    },
    featureCard: {
      width: FEATURE_CARD_WIDTH,
      aspectRatio: 16 / 9,
      borderRadius: 16,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      backgroundColor: colors.canvas,
    },
    featureCardPressed: {
      opacity: 0.92,
      transform: [{ scale: 0.985 }],
    },
    featureImage: {
      width: "100%",
      height: "100%",
    },
    chartSection: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
      padding: spacing.lg,
      marginBottom: spacing.lg,
      overflow: "hidden",
    },
    chartHeader: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: spacing.sm,
      paddingBottom: spacing.md,
      marginBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? "#262626" : "#EFEFEF",
    },
    chartTitleBlock: {
      flex: 1,
    },
    sectionTitle: {
      ...typography.cardTitle,
      color: colors.text,
    },
    selectedMonthLabel: {
      ...typography.captionSm,
      color: colors.textMuted,
      marginTop: 2,
    },
    selectedBillValue: {
      ...typography.headingMd,
      color: isDark ? colors.primary : colors.primaryPressed,
      fontVariant: ["tabular-nums"],
    },
    emptyWrap: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xl,
    },
  };
};

const DashboardScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  // ---------- Data source (unchanged data flow) ----------
  const passedBillData = route?.params?.billData ?? null;

  const [billData, setBillData] = useState(passedBillData);
  const [isLoading, setIsLoading] = useState(!passedBillData);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const skipInitialFetchRef = useRef(Boolean(passedBillData));
  const hasLoadedRef = useRef(Boolean(passedBillData));

  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const [isRibbonDragging, setIsRibbonDragging] = useState(false);

  const fetchBillData = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) {
      setIsLoading(true);
    }
    setLoadError("");

    try {
      const result = await apiClient.get(API_ENDPOINTS.BILL.GET_BILL_DATA);

      if (result.status === 401 || result.status === 422) {
        return { aborted: true };
      }

      if (result.success && result.status === 200 && result.data) {
        return { data: result.data };
      }

      return {
        error: getDisplayMessage(
          result,
          "Could not load your bill data. Please try again.",
        ),
      };
    } catch {
      return {
        error: "Could not load your bill data. Please try again.",
      };
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (skipInitialFetchRef.current) {
        skipInitialFetchRef.current = false;
        return undefined;
      }

      let isActive = true;

      const load = async () => {
        const showLoader = !hasLoadedRef.current;
        const outcome = await fetchBillData({ showLoader });
        if (!isActive) return;

        if (!outcome.aborted) {
          if (outcome.data) {
            setBillData(outcome.data);
            hasLoadedRef.current = true;
          } else if (outcome.error && !hasLoadedRef.current) {
            setLoadError(outcome.error);
          }
        }
        setIsLoading(false);
      };

      load();

      return () => {
        isActive = false;
      };
    }, [fetchBillData]),
  );

  const billingHistory = billData?.billingHistory || [];
  const safeSelectedIndex =
    billingHistory.length > 0
      ? Math.min(selectedMonthIndex, billingHistory.length - 1)
      : 0;
  const selectedEntry = billingHistory[safeSelectedIndex] || null;
  const hasRenderableData = Boolean(billData && billingHistory.length > 0);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const outcome = await fetchBillData({ showLoader: false });
    if (!outcome.aborted && outcome.data) {
      setBillData(outcome.data);
      hasLoadedRef.current = true;
    }
    setIsRefreshing(false);
  };

  const handleRetry = async () => {
    setBillData(null);
    hasLoadedRef.current = false;
    const outcome = await fetchBillData({ showLoader: true });
    if (!outcome.aborted) {
      if (outcome.data) {
        setBillData(outcome.data);
        hasLoadedRef.current = true;
      } else if (outcome.error) {
        setLoadError(outcome.error);
      }
    }
    setIsLoading(false);
  };

  if (!hasRenderableData && isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar />
        <DashboardSkeleton />
      </SafeAreaView>
    );
  }

  if (!hasRenderableData) {
    const isError = Boolean(loadError);

    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AppTopBar />
          <View style={[styles.contentWrap, styles.emptyWrap]}>
            <EmptyState
              icon={
                isError ? "cloud-offline-outline" : "document-text-outline"
              }
              title={
                isError ? "Couldn't load your bill data" : "No bill data yet"
              }
              message={
                loadError ||
                "Upload your electricity bill to see monthly usage and charges here."
              }
              actionLabel="Try Again"
              onAction={handleRetry}
            />
          </View>
        </ScrollView>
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
        scrollEnabled={!isRibbonDragging}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Interactive elastic diagonal ribbon pinned across top bar + hero */}
        <ElasticRibbonOverlay
          windowWidth={windowWidth}
          heroHeight={heroHeight}
          onDragStateChange={setIsRibbonDragging}
        />

        {/* 1. Top bar: theme-aware logo + app name (scrolls with content) */}
        <AppTopBar />

        {/* 2. Seamless edge-to-edge 16:9 top illustration directly below top bar */}
        <View style={styles.topHeroWrap}>
          <Image
            source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
            style={{ width: windowWidth, height: heroHeight }}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        </View>

        <View style={styles.contentWrap}>
          {/* 3. Consumer details & bill summary */}
          <View style={styles.sectionPadded}>
            <View style={styles.consumerCardGap}>
              <ConsumerInfoCard data={billData} />
            </View>
            <QuickStatGrid data={billData} />
          </View>

          {/* 4. Horizontally scrollable theme-aware feature strip */}
          <View style={styles.featureStripWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={FEATURE_CARD_WIDTH + FEATURE_CARD_GAP}
              snapToAlignment="start"
              contentContainerStyle={styles.featureStripContent}
            >
              {FEATURE_CARDS.map((card) => (
                <Pressable
                  key={card.id}
                  onPress={() => navigation?.navigate(card.route)}
                  accessibilityRole="button"
                  accessibilityLabel={card.label}
                  style={({ pressed }) => [
                    styles.featureCard,
                    pressed && styles.featureCardPressed,
                  ]}
                >
                  <Image
                    source={isDark ? card.darkImage : card.lightImage}
                    style={styles.featureImage}
                    resizeMode="cover"
                    accessibilityIgnoresInvertColors
                  />
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* 5. Billing History bar chart */}
          <View style={styles.sectionPaddedLast}>
            <View style={styles.chartSection}>
              <View style={styles.chartHeader}>
                <View style={styles.chartTitleBlock}>
                  <Text
                    style={styles.sectionTitle}
                    maxFontSizeMultiplier={1.3}
                  >
                    Billing History
                  </Text>
                  {selectedEntry ? (
                    <Text
                      style={styles.selectedMonthLabel}
                      maxFontSizeMultiplier={1.3}
                    >
                      {selectedEntry.month}
                    </Text>
                  ) : null}
                </View>

                {selectedEntry ? (
                  <Text
                    style={styles.selectedBillValue}
                    maxFontSizeMultiplier={1.25}
                  >
                    {formatCurrency(selectedEntry.bill)}
                  </Text>
                ) : null}
              </View>

              <UnitsBarChart
                data={billingHistory}
                selectedIndex={safeSelectedIndex}
                onSelect={setSelectedMonthIndex}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DashboardScreen;
