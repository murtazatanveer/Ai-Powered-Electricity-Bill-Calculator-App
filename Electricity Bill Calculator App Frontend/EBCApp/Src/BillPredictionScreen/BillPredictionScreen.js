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
import SectionCard from "../Common/Components/SectionCard";
import SlabBreakdownCard from "../Common/Components/SlabBreakdownCard";
import BillBreakdownCard from "../Common/Components/BillBreakdownCard";
import ErrorPopup from "../Common/Components/ErrorPopup";
import useHeroDimensions from "../Common/Hooks/useHeroDimensions";

import PredictionHeroCard from "./Components/PredictionHeroCard";
import BillPredictionSkeleton from "./Components/BillPredictionSkeleton";
import useBillPredictionScreen from "./Hooks/useBillPredictionScreen";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");
const NOT_FOUND_LIGHT = require("../SmartRecommendationScreen/assets/NotFound.png");
const NOT_FOUND_DARK = require("../SmartRecommendationScreen/assets/NotFound-dark.png");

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
  const { windowWidth, heroHeight } = useHeroDimensions();

  const {
    prediction,
    isLoading,
    isRedirecting,
    loadError,
    animationKey,
    errorPopup,
    closeErrorPopup,
  } = useBillPredictionScreen({ navigation, route });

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
          onClose={closeErrorPopup}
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
