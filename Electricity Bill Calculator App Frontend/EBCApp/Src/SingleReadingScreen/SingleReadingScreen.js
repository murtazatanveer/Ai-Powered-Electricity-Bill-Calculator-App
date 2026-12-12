import { useCallback, useEffect, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, Animated, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import HeaderWithBack from "../Common/Components/HeaderWithBack";
import SectionCard from "../Common/Components/SectionCard";

import ReadingStatusCard from "./Components/ReadingStatusCard";
import SlabBreakdownCard from "../Common/Components/SlabBreakdownCard";
import BillBreakdownCard from "../Common/Components/BillBreakdownCard";
import SingleReadingSkeleton from "./Components/SingleReadingSkeleton";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const createStyles = (theme) => ({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
  },
  container: {
    flex: 1,
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  sectionCard: {
    borderRadius: 18,
  },
  emptyWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.xl,
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyTitle: {
    ...theme.typography.headingMd,
    color: theme.colors.text,
    textAlign: "center",
  },
  emptyMessage: {
    ...theme.typography.bodySm,
    color: theme.colors.textMuted,
    textAlign: "center",
    marginTop: theme.spacing.sm,
    maxWidth: 300,
  },
  retryBtn: {
    marginTop: theme.spacing.lg,
    minWidth: 160,
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: 14,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  retryBtnPressed: {
    opacity: 0.88,
  },
  retryBtnText: {
    ...theme.typography.bodyStrong,
    color: theme.colors.onPrimary,
  },
});

const SingleReadingScreen = ({ navigation, route }) => {
  const { theme, colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const readingDocId = route?.params?.readingDocId ?? null;

  const [reading, setReading] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const sectionsOpacity = useRef(new Animated.Value(0)).current;

  const fetchReading = useCallback(
    async (activeRef = { current: true }) => {
      if (!readingDocId) {
        setIsLoading(false);
        setLoadError("No reading reference was provided.");
        return;
      }

      setIsLoading(true);
      setLoadError("");

      try {
        const result = await apiClient.get(
          API_ENDPOINTS.READINGS.GET_BY_ID(readingDocId),
        );

        if (!activeRef.current) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        if (result.success && result.status === 200 && result.data) {
          setReading(result.data);
        } else {
          setLoadError(
            getDisplayMessage(
              result,
              "Could not load this reading. Please try again.",
            ),
          );
        }
      } catch {
        if (!activeRef.current) return;
        setLoadError("Could not load this reading. Please try again.");
      } finally {
        if (activeRef.current) setIsLoading(false);
      }
    },
    [readingDocId],
  );

  useEffect(() => {
    const activeRef = { current: true };
    fetchReading(activeRef);
    return () => {
      activeRef.current = false;
    };
  }, [fetchReading]);

  const handleRetry = useCallback(() => {
    fetchReading({ current: true });
  }, [fetchReading]);

  useEffect(() => {
    if (!reading) return;

    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.timing(sectionsOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  }, [reading, headerOpacity, sectionsOpacity]);

  const handleBack = () => {
    if (navigation?.goBack) navigation.goBack();
    else navigation?.navigate?.("MainTabs", { screen: "ReadingsScreen" });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <SingleReadingSkeleton />
      </SafeAreaView>
    );
  }

  if (!reading) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <View style={styles.container}>
          <HeaderWithBack
            title="Reading Detail"
            subtitle="Meter Reading"
            onBack={handleBack}
            showCornerSquare={false}
            surfaceVariant="surface"
            rounded
          />
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No reading data</Text>
            <Text style={styles.emptyMessage}>
              {loadError || "We couldn't load this reading."}
            </Text>
            {readingDocId ? (
              <Pressable
                onPress={handleRetry}
                accessibilityRole="button"
                accessibilityLabel="Retry loading reading"
                style={({ pressed }) => [
                  styles.retryBtn,
                  pressed && styles.retryBtnPressed,
                ]}
              >
                <Text style={styles.retryBtnText}>Retry</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={{ opacity: headerOpacity }}>
          <HeaderWithBack
            title="Reading Detail"
            subtitle="Meter Reading"
            onBack={handleBack}
            showCornerSquare={false}
            surfaceVariant="surface"
            rounded
          />
        </Animated.View>

        <ReadingStatusCard reading={reading} />

        <Animated.View style={{ opacity: sectionsOpacity }}>
          <SectionCard
            title="Slab-wise Energy Cost"
            showCornerSquare={false}
            style={styles.sectionCard}
          >
            <SlabBreakdownCard slabs={reading.slabWiseEnergyCost} rounded />
          </SectionCard>

          <SectionCard
            title="Bill Breakdown"
            showCornerSquare={false}
            style={styles.sectionCard}
          >
            <BillBreakdownCard
              breakdown={reading.billBreakDown}
              rounded
              surfaceVariant="surface"
            />
          </SectionCard>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SingleReadingScreen;
