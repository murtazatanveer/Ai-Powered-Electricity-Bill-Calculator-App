import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import SectionCard from "../Common/Components/SectionCard";
import SlabBreakdownCard from "../Common/Components/SlabBreakdownCard";
import BillBreakdownCard from "../Common/Components/BillBreakdownCard";
import ErrorPopup from "../Common/Components/ErrorPopup";

import PredictionHeroCard from "./Components/PredictionHeroCard";
import BillPredictionSkeleton from "./Components/BillPredictionSkeleton";

import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

const TOP_IMAGE_LIGHT = require("./Top-Image.png");
const TOP_IMAGE_DARK = require("./Top-Image-dark.png");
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
      paddingBottom: 120,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
      marginBottom: spacing.lg,
    },
    bodyWrap: {
      width: "100%",
      maxWidth: 460,
      alignSelf: "center",
      paddingHorizontal: spacing.lg,
    },
    unitsCard: {
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 18,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.lg,
      alignItems: "center",
      justifyContent: "center",
    },
    unitsText: {
      ...typography.bodyMd,
      color: colors.text,
      textAlign: "center",
      lineHeight: 22,
    },
    unitsValue: {
      fontFamily: fonts.bold,
      color: colors.primary,
      fontVariant: ["tabular-nums"],
    },
    sectionCard: {
      borderRadius: 18,
    },
    emptyWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      paddingBottom: 120,
    },
    emptyImage: {
      width: 220,
      height: 180,
      marginBottom: spacing.lg,
    },
    emptyTitle: {
      ...typography.headingMd,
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

const BillPredictionScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  const refreshAt = route?.params?.refreshAt || 0;

  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [animationKey, setAnimationKey] = useState(0);
  const [errorPopup, setErrorPopup] = useState({
    visible: false,
    title: "",
    message: "",
  });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setIsLoading(true);
      setIsRedirecting(false);
      setLoadError("");

      (async () => {
        try {
          const result = await apiClient.get(API_ENDPOINTS.MODEL_INPUT.PREDICT);
          if (!isActive) return;

          if (result.status === 401) {
            return;
          }

          if (result.status === 409) {
            const rawMsg = String(result.message || "").toLowerCase();
            if (rawMsg.includes("model input")) {
              setIsRedirecting(true);
              setPrediction(null);
              navigation?.navigate?.("ModelInputsScreen", {
                mode: "create",
                returnTo: "BillPredictionScreen",
                triggerAt: Date.now(),
              });
              return;
            }
          }

          if (result.success && result.status === 200 && result.data) {
            setPrediction(result.data);
            setAnimationKey((k) => k + 1);
          } else {
            const msg = getDisplayMessage(
              result,
              "Unable to generate your bill prediction right now.",
            );
            setPrediction(null);
            setLoadError(msg);
          }
        } catch {
          if (!isActive) return;
          const msg = "Unable to generate your bill prediction right now.";
          setPrediction(null);
          setLoadError(msg);
          setErrorPopup({
            visible: true,
            title: "Network Error",
            message: msg,
          });
        } finally {
          if (isActive) setIsLoading(false);
        }
      })();

      return () => {
        isActive = false;
      };
    }, [navigation, refreshAt]),
  );

  if (isLoading || isRedirecting) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <BillPredictionSkeleton />
      </SafeAreaView>
    );
  }

  if (!prediction) {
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
          <View style={styles.emptyWrap}>
            <Image
              source={isDark ? NOT_FOUND_DARK : NOT_FOUND_LIGHT}
              style={styles.emptyImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.emptyTitle} maxFontSizeMultiplier={1.3}>
              No prediction available
            </Text>
            <Text style={styles.emptyMessage} maxFontSizeMultiplier={1.35}>
              {loadError ||
                "We couldn't generate a bill prediction for your next cycle yet."}
            </Text>
          </View>
        </ScrollView>

        <ErrorPopup
          visible={errorPopup.visible}
          title={errorPopup.title}
          message={errorPopup.message}
          onClose={() =>
            setErrorPopup({ visible: false, title: "", message: "" })
          }
        />
      </SafeAreaView>
    );
  }

  const monthLabel = prediction.month || "next month";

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
        {/* (a) App Top Bar */}
        <AppTopBar />

        {/* (b) Full-width 16:9 Top Image (Theme-Aware) */}
        <View style={styles.topHeroWrap}>
          <Image
            source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
            style={{ width: windowWidth, height: heroHeight }}
            resizeMode="cover"
            accessibilityLabel="Bill prediction illustration"
          />
        </View>

        <View style={styles.bodyWrap}>
          {/* (c) Rounded Liquid Glass Fill Prediction Card */}
          <PredictionHeroCard
            prediction={prediction}
            animationKey={animationKey}
          />

          {/* (d) Rounded Transparent Card with Green Border */}
          <View style={styles.unitsCard}>
            <Text style={styles.unitsText} maxFontSizeMultiplier={1.35}>
              Predicted Units Consumed for {monthLabel} is{" "}
              <Text style={styles.unitsValue}>{prediction.units}</Text>
            </Text>
          </View>

          {/* (e) Bill Details Section (matching Single Reading Screen) */}
          <SectionCard
            title="Slab-wise Energy Cost"
            showCornerSquare={false}
            style={styles.sectionCard}
          >
            <SlabBreakdownCard slabs={prediction.slabWiseEnergyCost} rounded />
          </SectionCard>

          <SectionCard
            title="Bill Breakdown"
            showCornerSquare={false}
            style={styles.sectionCard}
          >
            <BillBreakdownCard
              breakdown={prediction.billBreakDown}
              rounded
              surfaceVariant="surface"
            />
          </SectionCard>
        </View>
      </ScrollView>

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={() => setErrorPopup({ visible: false, title: "", message: "" })}
      />
    </SafeAreaView>
  );
};

export default BillPredictionScreen;
