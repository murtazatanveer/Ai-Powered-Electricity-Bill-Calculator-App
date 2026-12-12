import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Platform,
  ScrollView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import InfoBanner from "../Auth/Components/InfoBanner";

import TariffCategoryCarousel from "./Components/TariffCategoryCarousel";
import TariffRatesSkeleton from "./Components/TariffRatesSkeleton";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");
const NEPRA_IMAGE_LIGHT = require("./Nepra.png");
const NEPRA_IMAGE_DARK = require("./Nepra-dark.png");
const NOT_FOUND_LIGHT = require("../SmartRecommendationScreen/NotFound.png");
const NOT_FOUND_DARK = require("../SmartRecommendationScreen/NotFound-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 116,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
      marginBottom: spacing.md,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
    },
    bannerWrap: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.sm,
    },
    nepraWrap: {
      width: "100%",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.canvas,
      marginTop: spacing.xs,
    },
    sourceBannerWrap: {
      width: "100%",
      maxWidth: 560,
      alignSelf: "center",
      paddingHorizontal: spacing.lg,
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },
    sourceBanner: {
      backgroundColor: colors.primary,
      borderRadius: 16,
      paddingVertical: spacing.md + 2,
      paddingHorizontal: spacing.lg,
      alignItems: "center",
      justifyContent: "center",
    },
    sourceBannerText: {
      fontFamily: Platform.select({
        ios: "Times New Roman",
        android: "serif",
        default: "Times New Roman",
      }),
      fontSize: 15,
      lineHeight: 22,
      color: "#000000",
      textAlign: "center",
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

const TariffRatesScreen = () => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));
  const nepraWidth = Math.round(windowWidth * 0.55);
  const nepraHeight = Math.round(nepraWidth * (9 / 16));

  const [tariff, setTariff] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchTariff = useCallback(async (activeRef = { current: true }) => {
    setIsLoading(true);
    setLoadError("");

    try {
      const result = await apiClient.get(API_ENDPOINTS.TARIFF.GET_RATES);

      if (!activeRef.current) return;

      if (result.status === 401 || result.status === 422) {
        return;
      }

      if (result.success && result.status === 200 && result.data) {
        setTariff(result.data);
      } else {
        setLoadError(
          getDisplayMessage(
            result,
            "Could not load tariff rates. Please try again.",
          ),
        );
      }
    } catch {
      if (!activeRef.current) return;
      setLoadError("Could not load tariff rates. Please try again.");
    } finally {
      if (activeRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const activeRef = { current: true };
    fetchTariff(activeRef);
    return () => {
      activeRef.current = false;
    };
  }, [fetchTariff]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar />
        <TariffRatesSkeleton />
      </SafeAreaView>
    );
  }

  const categories = tariff
    ? [
        { key: "lifeline", slabs: tariff.lifeline || [] },
        { key: "protected", slabs: tariff.protected || [] },
        { key: "unprotected", slabs: tariff.unprotected || [] },
      ].filter((c) => c.slabs.length > 0)
    : [];

  if (!tariff || categories.length === 0) {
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
              No tariff data
            </Text>
            <Text style={styles.emptyMessage} maxFontSizeMultiplier={1.35}>
              {loadError || "We couldn't load the tariff rates."}
            </Text>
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
        contentContainerStyle={styles.scrollContent}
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
          {loadError ? (
            <View style={styles.bannerWrap}>
              <InfoBanner
                type="error"
                message={loadError}
                onHide={() => setLoadError("")}
              />
            </View>
          ) : null}

          <TariffCategoryCarousel categories={categories} />
        </View>

        <View style={styles.nepraWrap}>
          <Image
            source={isDark ? NEPRA_IMAGE_DARK : NEPRA_IMAGE_LIGHT}
            style={{ width: nepraWidth, height: nepraHeight }}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        </View>

        <View style={styles.sourceBannerWrap}>
          <View style={styles.sourceBanner}>
            <Text style={styles.sourceBannerText} maxFontSizeMultiplier={1.3}>
              Tariff rates are sourced directly from official NEPRA resources.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default TariffRatesScreen;
