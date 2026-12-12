import { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  FlatList,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import ConfirmDialog from "../Common/Components/ConfirmDialog";
import UnitsLiquidCard from "./Components/UnitsLiquidCard";
import ReadingsSkeleton from "./Components/ReadingsSkeleton";
import ReadingCard from "./Components/ReadingCard";
import { formatReadingDate, formatCurrency } from "./Utils/formatMonthYear";

import apiClient from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const PAGE_SIZE = 5;
const NOT_FOUND_LIGHT = require("../SmartRecommendationScreen/NotFound.png");
const NOT_FOUND_DARK = require("../SmartRecommendationScreen/NotFound-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    listContent: {
      flexGrow: 1,
      paddingBottom: 116,
    },
    headerInner: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.xs,
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: spacing.md,
      marginBottom: spacing.md,
    },
    addButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.xs,
      minHeight: 40,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xs,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      justifyContent: "center",
    },
    addButtonPressed: {
      opacity: 0.75,
    },
    addButtonText: {
      ...typography.buttonSm,
      color: colors.primary,
    },
    listItemWrap: {
      paddingHorizontal: spacing.lg,
    },
    footerLoader: {
      paddingVertical: spacing.md,
      alignItems: "center",
      justifyContent: "center",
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
    deleteDetails: {
      backgroundColor: colors.surfaceSoft,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.sm + 2,
      paddingHorizontal: spacing.md,
      gap: spacing.xs + 2,
    },
    deleteDetailRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    deleteDetailLabel: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    deleteDetailValue: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
  };
};

const ReadingsScreen = ({ navigation }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  // ---------- Paginated data ----------
  const [readings, setReadings] = useState([]);
  const [isLoadingReadings, setIsLoadingReadings] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [liquidTrigger, setLiquidTrigger] = useState(0);
  const hasLoadedOnceRef = useRef(false);
  const isFetchingMoreRef = useRef(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchInitialReadings = useCallback(
    async (isActiveRef = { current: true }) => {
      if (!hasLoadedOnceRef.current) {
        setIsLoadingReadings(true);
      }

      try {
        const result = await apiClient.get(
          `${API_ENDPOINTS.READINGS.GET_ALL}?limit=${PAGE_SIZE}`,
        );

        if (!isActiveRef.current) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        if (result.success && Array.isArray(result.data)) {
          setReadings(result.data);
          setHasMore(result.data.length === PAGE_SIZE);
          hasLoadedOnceRef.current = true;
        } else if (result.success && !result.data) {
          setReadings([]);
          setHasMore(false);
          hasLoadedOnceRef.current = true;
        } else if (!hasLoadedOnceRef.current) {
          setReadings([]);
          setHasMore(false);
        }
      } catch {
        if (!isActiveRef.current) return;
        if (!hasLoadedOnceRef.current) {
          setReadings([]);
          setHasMore(false);
        }
      } finally {
        if (isActiveRef.current) setIsLoadingReadings(false);
      }
    },
    [],
  );

  const fetchNextPage = useCallback(async () => {
    if (
      isFetchingMoreRef.current ||
      !hasMore ||
      isLoadingReadings ||
      readings.length === 0
    ) {
      return;
    }

    const lastDocId = readings[readings.length - 1]?.docId;
    if (!lastDocId) return;

    isFetchingMoreRef.current = true;
    setIsLoadingMore(true);

    try {
      const result = await apiClient.get(
        `${API_ENDPOINTS.READINGS.GET_ALL}?limit=${PAGE_SIZE}&lastDocId=${encodeURIComponent(lastDocId)}`,
      );

      if (result.success && Array.isArray(result.data)) {
        const nextItems = result.data;
        setHasMore(nextItems.length === PAGE_SIZE);

        if (nextItems.length > 0) {
          setReadings((prev) => {
            const seen = new Set(prev.map((r) => r.docId));
            const uniqueNext = nextItems.filter((r) => !seen.has(r.docId));
            return uniqueNext.length > 0 ? [...prev, ...uniqueNext] : prev;
          });
        }
      } else {
        setHasMore(false);
      }
    } catch {
      // Stop pagination silently on transient error; user can scroll again
    } finally {
      isFetchingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingReadings, readings]);

  const handleScroll = useCallback(
    (event) => {
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;
      if (contentOffset.y <= 0) return;
      const distanceFromBottom =
        contentSize.height - (contentOffset.y + layoutMeasurement.height);
      if (distanceFromBottom <= 180) {
        fetchNextPage();
      }
    },
    [fetchNextPage],
  );

  useFocusEffect(
    useCallback(() => {
      const activeRef = { current: true };
      fetchInitialReadings(activeRef);
      return () => {
        activeRef.current = false;
      };
    }, [fetchInitialReadings]),
  );

  const latestReadingDocId = readings[0]?.docId ?? null;

  const thisMonthUnits = useMemo(() => {
    if (readings.length === 0) return 0;
    const latestDate = new Date(readings[0].createdAt);
    const latestMonth = latestDate.getMonth();
    const latestYear = latestDate.getFullYear();
    const sameMonth = readings.filter((r) => {
      const d = new Date(r.createdAt);
      return d.getMonth() === latestMonth && d.getFullYear() === latestYear;
    });
    return Math.max(...sameMonth.map((r) => r.consumedUnits ?? 0), 0);
  }, [readings]);

  const latestMonthLabel = useMemo(() => {
    const d = readings.length > 0 ? new Date(readings[0].createdAt) : new Date();
    const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
    return validDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [readings]);

  const handleReadingPress = useCallback(
    (reading) => {
      navigation?.navigate("SingleReadingScreen", {
        readingDocId: reading.docId,
      });
    },
    [navigation],
  );

  const handleAddReading = useCallback(() => {
    navigation?.navigate("BillCalculationScreen");
  }, [navigation]);

  const handleDeletePress = useCallback((reading) => {
    setPendingDelete(reading);
  }, []);

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setPendingDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete?.docId) return;

    setIsDeleting(true);

    try {
      const result = await apiClient.delete(
        API_ENDPOINTS.READINGS.DELETE(pendingDelete.docId),
      );

      if (result.success) {
        setReadings((prev) =>
          prev.filter((r) => r.docId !== pendingDelete.docId),
        );
        setLiquidTrigger((k) => k + 1);
      }
      setPendingDelete(null);
    } catch {
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoadingReadings) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar />
        <ReadingsSkeleton />
      </SafeAreaView>
    );
  }

  const renderListHeader = () => (
    <View>
      <AppTopBar />
      <View style={styles.headerInner}>
        <UnitsLiquidCard
          units={thisMonthUnits}
          monthLabel={latestMonthLabel}
          animationKey={liquidTrigger}
        />

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleAddReading}
            accessibilityRole="button"
            accessibilityLabel="Add reading"
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.addButtonPressed,
            ]}
          >
            <Ionicons name="add" size={18} color={colors.primary} />
            <Text style={styles.addButtonText} maxFontSizeMultiplier={1.25}>
              Add Reading
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      {readings.length === 0 ? (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {renderListHeader()}
          <View style={styles.emptyWrap}>
            <Image
              source={isDark ? NOT_FOUND_DARK : NOT_FOUND_LIGHT}
              style={styles.emptyImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.3}>
              No readings found
            </Text>
            <Text style={styles.emptyMessage} maxFontSizeMultiplier={1.35}>
              Your meter readings will appear here once you add one.
            </Text>
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={readings}
          keyExtractor={(item, index) =>
            item.docId || `${item.createdAt}-${index}`
          }
          ListHeaderComponent={renderListHeader}
          ListFooterComponent={
            isLoadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : null
          }
          onScroll={handleScroll}
          scrollEventThrottle={100}
          onScrollEndDrag={handleScroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => {
            const isLast = index === readings.length - 1;
            const isLatestReading =
              Boolean(latestReadingDocId) && item.docId === latestReadingDocId;
            return (
              <View style={styles.listItemWrap}>
                <ReadingCard
                  reading={item}
                  onPress={handleReadingPress}
                  onDelete={handleDeletePress}
                  isLast={isLast}
                  canDelete={isLatestReading}
                />
              </View>
            );
          }}
        />
      )}

      <ConfirmDialog
        visible={!!pendingDelete}
        title="Delete this reading?"
        message="This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        confirmColor={colors.error}
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      >
        {pendingDelete ? (
          <View style={styles.deleteDetails}>
            <View style={styles.deleteDetailRow}>
              <Text style={styles.deleteDetailLabel}>Date</Text>
              <Text style={styles.deleteDetailValue}>
                {formatReadingDate(pendingDelete.createdAt)}
              </Text>
            </View>

            <View style={styles.deleteDetailRow}>
              <Text style={styles.deleteDetailLabel}>Units</Text>
              <Text style={styles.deleteDetailValue}>
                {pendingDelete.consumedUnits} kWh
              </Text>
            </View>

            <View style={styles.deleteDetailRow}>
              <Text style={styles.deleteDetailLabel}>Bill</Text>
              <Text style={styles.deleteDetailValue}>
                {formatCurrency(pendingDelete.totalBill)}
              </Text>
            </View>
          </View>
        ) : null}
      </ConfirmDialog>
    </SafeAreaView>
  );
};

export default ReadingsScreen;
