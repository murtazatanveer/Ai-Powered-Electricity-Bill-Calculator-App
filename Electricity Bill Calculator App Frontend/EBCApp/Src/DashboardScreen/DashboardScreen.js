import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import EmptyState from "../Common/Components/EmptyState";
import DashboardSkeleton from "../Common/Components/DashboardSkeleton";
import useHeroDimensions from "../Common/Hooks/useHeroDimensions";

import ConsumerInfoCard from "./Components/ConsumerInfoCard";
import QuickStatGrid from "./Components/QuickStatGrid";
import UnitsBarChart from "./Components/UnitsBarChart";
import ElasticRibbonOverlay from "./Components/ElasticRibbonOverlay";
import useDashboardScreen from "./Hooks/useDashboardScreen";

import { formatCurrency } from "../ReadingsScreen/Utils/formatMonthYear";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");

const FEATURE_CARDS = [
  {
    id: "calculate",
    label: "Calculate Your Bill",
    route: "BillCalculationScreen",
    lightImage: require("./assets/Image 1.png"),
    darkImage: require("./assets/Image 1-dark.png"),
  },
  {
    id: "manage",
    label: "Manage Your Bills",
    route: "ReadingsScreen",
    lightImage: require("./assets/Image 2.png"),
    darkImage: require("./assets/Image 2-dark.png"),
  },
  {
    id: "predict",
    label: "Predict Your Bills",
    route: "BillPredictionScreen",
    lightImage: require("./assets/Image 3.png"),
    darkImage: require("./assets/Image 3-dark.png"),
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
  const { windowWidth, heroHeight } = useHeroDimensions();

  const {
    billData,
    isLoading,
    isRefreshing,
    loadError,
    setSelectedMonthIndex,
    isRibbonDragging,
    setIsRibbonDragging,
    billingHistory,
    safeSelectedIndex,
    selectedEntry,
    hasRenderableData,
    handleRefresh,
    handleRetry,
  } = useDashboardScreen({ route });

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
