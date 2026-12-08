import { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import {
  COLORS,
  SPACING,
  TYPOGRAPHY,
  BORDER_RADIUS,
  SHADOWS,
} from "../Theme/colors";

import ScreenHeader from "../Common/Components/ScreenHeader";
import ScreenBackground from "../Common/Components/ScreenBackground";
import PrimaryButton from "../Common/Components/PrimaryButton";
import DashboardSkeleton from "../Common/Components/DashboardSkeleton";

import ConsumerInfoCard from "./Components/ConsumerInfoCard";
import QuickStatGrid from "./Components/QuickStatGrid";
import UnitsBarChart from "./Components/UnitsBarChart";

import { formatCurrency } from "../ReadingsScreen/Utils/formatMonthYear";
import useCountUp from "../Common/Hooks/useCountUp";
import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

// ============================================================
// Bill badge sub-component
// ============================================================
const BillBadge = ({ entry }) => {
  const animatedBill = useCountUp(entry.bill, 2400);

  return (
    <View style={styles.billBadge}>
      <View style={styles.billBadgeLeft}>
        <View style={styles.billBadgeIcon}>
          <Ionicons name="receipt-outline" size={16} color={COLORS.primary} />
        </View>
        <View>
          <Text style={styles.billBadgeMonth}>{entry.month}</Text>
          <Text style={styles.billBadgeLabel}>Electricity Bill</Text>
        </View>
      </View>

      <Text style={styles.billBadgeValue}>{formatCurrency(animatedBill)}</Text>
    </View>
  );
};

const DashboardScreen = ({ navigation, route, openDrawer }) => {
  // ---------- Data source ----------
  const passedBillData = route?.params?.billData ?? null;

  const [billData, setBillData] = useState(passedBillData);
  const [isLoading, setIsLoading] = useState(!passedBillData);
  const [loadError, setLoadError] = useState("");
  const skipInitialFetchRef = useRef(Boolean(passedBillData));
  const hasLoadedRef = useRef(Boolean(passedBillData));

  // Selected billing-history month
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);

  // ---------- Fetch helper ----------
  const fetchBillData = useCallback(async ({ showLoader = false } = {}) => {
    if (showLoader) {
      setIsLoading(true);
    }
    setLoadError("");

    try {
      const result = await apiClient.get(API_ENDPOINTS.BILL.GET_BILL_DATA);

      // ---- Auth errors during logout are expected — ignore silently ----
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

  // ---------- Refresh on screen focus ----------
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

  // ---------- Derived ----------
  const billingHistory = billData?.billingHistory || [];
  const safeSelectedIndex =
    billingHistory.length > 0
      ? Math.min(selectedMonthIndex, billingHistory.length - 1)
      : 0;
  const selectedEntry = billingHistory[safeSelectedIndex] || null;

  const hasRenderableData = Boolean(billData && billingHistory.length > 0);

  // ---------- Entry animations ----------
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const infoTranslateY = useRef(new Animated.Value(30)).current;
  const infoOpacity = useRef(new Animated.Value(0)).current;
  const statsOpacity = useRef(new Animated.Value(0)).current;
  const chartOpacity = useRef(new Animated.Value(0)).current;
  const actionsOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!hasRenderableData) return;

    Animated.sequence([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(infoTranslateY, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(infoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(statsOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(chartOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(actionsOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [
    hasRenderableData,
    headerOpacity,
    infoTranslateY,
    infoOpacity,
    statsOpacity,
    chartOpacity,
    actionsOpacity,
  ]);

  // ---------- Actions ----------
  const handleAddReading = () => {
    navigation?.navigate("BillCalculationScreen");
  };

  const handlePrediction = () => {
    navigation?.navigate("SmartRecommendationScreen");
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

  // ============================================================
  // RENDER PRIORITY
  // ============================================================

  // ---------- 1. Skeleton ----------
  if (!hasRenderableData && isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />
        <ScreenBackground />
        <DashboardSkeleton />
      </SafeAreaView>
    );
  }

  // ---------- 2. Empty / error state ----------
  if (!hasRenderableData) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={COLORS.background}
        />
        <ScreenBackground />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ScreenHeader
            title="Dashboard"
            subtitle="Your electricity overview"
            onMenuPress={openDrawer}
          />
          <View style={styles.emptyCard}>
            <Ionicons
              name="alert-circle-outline"
              size={40}
              color={COLORS.warning}
            />
            <Text style={styles.emptyTitle}>No data available</Text>
            <Text style={styles.emptyMessage}>
              {loadError ||
                "We couldn't find your bill data. Please try again later."}
            </Text>
            <PrimaryButton
              title="Retry"
              onPress={handleRetry}
              iconName="refresh-outline"
              style={{ marginTop: SPACING.md }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ---------- 3. Full dashboard ----------
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScreenBackground />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: headerOpacity }}>
          <ScreenHeader
            title="Dashboard"
            subtitle="Your electricity overview"
            onMenuPress={openDrawer}
          />
        </Animated.View>

        <Animated.View
          style={{
            opacity: infoOpacity,
            transform: [{ translateY: infoTranslateY }],
          }}
        >
          <ConsumerInfoCard data={billData} />
        </Animated.View>

        <Animated.View style={{ opacity: statsOpacity }}>
          <QuickStatGrid data={billData} />
        </Animated.View>

        <Animated.View style={{ opacity: chartOpacity }}>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Billing History</Text>
                <Text style={styles.cardSubtitle}>
                  Units consumed per month
                </Text>
              </View>
            </View>

            {selectedEntry ? <BillBadge entry={selectedEntry} /> : null}

            <UnitsBarChart
              data={billingHistory}
              selectedIndex={safeSelectedIndex}
              onSelect={setSelectedMonthIndex}
            />
          </View>
        </Animated.View>

        <Animated.View
          style={[styles.actionsWrap, { opacity: actionsOpacity }]}
        >
          <PrimaryButton
            title="Add New Reading"
            onPress={handleAddReading}
            iconName="add-circle-outline"
            style={styles.actionButton}
          />
          <PrimaryButton
            title="Smart Recommendations"
            onPress={handlePrediction}
            iconName="bulb-outline"
            variant="outline"
            style={styles.actionButton}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  card: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  cardSubtitle: {
    fontSize: TYPOGRAPHY.sizes.xs,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // ---------- Bill badge ----------
  billBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primaryFade,
    borderWidth: 1,
    borderColor: COLORS.primaryLight,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  billBadgeLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    flex: 1,
  },
  billBadgeIcon: {
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.small,
  },
  billBadgeMonth: {
    fontSize: TYPOGRAPHY.sizes.sm,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.textPrimary,
  },
  billBadgeLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 1,
  },
  billBadgeValue: {
    fontSize: TYPOGRAPHY.sizes.xl,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.primary,
    letterSpacing: -0.5,
    fontVariant: ["tabular-nums"],
  },

  // ---------- Empty ----------
  emptyCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.medium,
  },
  emptyTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptyMessage: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: SPACING.xs,
    lineHeight: 20,
  },

  actionsWrap: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  actionButton: {
    width: "100%",
  },
});

export default DashboardScreen;
