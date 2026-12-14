import { useEffect, useRef, useState } from "react";
import { View, Text, Animated, Easing, StyleSheet, Platform } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme, useThemedStyles } from "../../Theme";
import { formatCurrency } from "../../ReadingsScreen/Utils/formatMonthYear";

const DEFAULT_CARD_HEIGHT = 176;
const WAVE_HEIGHT = 24;

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
  return {
    card: {
      position: "relative",
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: spacing.xl,
      marginBottom: spacing.lg,
      overflow: "hidden",
    },
    liquidLayer: {
      position: "absolute",
      left: 0,
      right: 0,
      top: -WAVE_HEIGHT,
    },
    waveWrap: {
      width: "200%",
      height: WAVE_HEIGHT,
    },
    liquidBody: {
      flex: 1,
      backgroundColor: colors.primary,
    },
    content: {
      position: "relative",
      zIndex: 2,
    },
    eyebrow: {
      fontFamily: fonts.bold,
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.6,
      textTransform: "uppercase",
      color: "rgba(0, 0, 0, 0.72)",
      marginBottom: spacing.sm,
    },
    summaryText: {
      ...typography.bodyMd,
      fontSize: 16,
      lineHeight: 24,
      color: colors.onPrimary,
    },
    emphasis: {
      fontFamily: fonts.bold,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
    billAmount: {
      fontFamily: Platform.OS === "android" ? "serif" : "Times New Roman",
      fontWeight: "800",
      fontSize: 19,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
  };
};

const PredictionHeroCard = ({ prediction, animationKey = 0 }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const [cardHeight, setCardHeight] = useState(DEFAULT_CARD_HEIGHT);

  const fillTranslateY = useRef(new Animated.Value(DEFAULT_CARD_HEIGHT)).current;
  const waveShift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fillTranslateY.setValue(DEFAULT_CARD_HEIGHT);
    Animated.timing(fillTranslateY, {
      toValue: 0,
      duration: 3400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    }).start();

    const waveLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(waveShift, {
          toValue: -60,
          duration: 3600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(waveShift, {
          toValue: 0,
          duration: 3600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    );
    waveLoop.start();

    return () => {
      waveLoop.stop();
    };
  }, [animationKey, fillTranslateY, waveShift]);

  const handleLayout = (event) => {
    const measured = Math.ceil(event.nativeEvent.layout.height);
    if (measured > 0 && measured !== cardHeight) {
      setCardHeight(measured);
    }
  };

  const monthLabel = prediction.month || "next month";
  const billAmount = formatCurrency(prediction.totalBill);
  const statusChanged =
    prediction.currentStatus &&
    prediction.effectiveStatus &&
    prediction.currentStatus !== prediction.effectiveStatus;

  return (
    <View style={styles.card} onLayout={handleLayout}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.liquidLayer,
          {
            height: cardHeight + WAVE_HEIGHT + 16,
            transform: [{ translateY: fillTranslateY }],
          },
        ]}
      >
        <Animated.View
          style={[styles.waveWrap, { transform: [{ translateX: waveShift }] }]}
        >
          <Svg
            width="100%"
            height={WAVE_HEIGHT}
            viewBox="0 0 600 24"
            preserveAspectRatio="none"
            style={StyleSheet.absoluteFillObject}
          >
            <Path
              d="M0 12 Q 75 0, 150 12 T 300 12 T 450 12 T 600 12 L 600 24 L 0 24 Z"
              fill={colors.primary}
            />
          </Svg>
        </Animated.View>
        <View style={styles.liquidBody} />
      </Animated.View>

      <View style={styles.content}>
        <Text style={styles.eyebrow} maxFontSizeMultiplier={1.25}>
          ESTIMATED BILL
        </Text>

        {statusChanged ? (
          <Text style={styles.summaryText} maxFontSizeMultiplier={1.35}>
            Your estimated bill for{" "}
            <Text style={styles.emphasis}>{monthLabel}</Text> is{" "}
            <Text style={styles.billAmount}>{billAmount}</Text> and your consumer
            status will change from{" "}
            <Text style={styles.emphasis}>{prediction.currentStatus}</Text> to{" "}
            <Text style={styles.emphasis}>{prediction.effectiveStatus}</Text>.
          </Text>
        ) : (
          <Text style={styles.summaryText} maxFontSizeMultiplier={1.35}>
            Your estimated bill for{" "}
            <Text style={styles.emphasis}>{monthLabel}</Text> is{" "}
            <Text style={styles.billAmount}>{billAmount}</Text> and your predicted
            consumer status for this month is{" "}
            <Text style={styles.emphasis}>{prediction.effectiveStatus}</Text>.
          </Text>
        )}
      </View>
    </View>
  );
};

export default PredictionHeroCard;
