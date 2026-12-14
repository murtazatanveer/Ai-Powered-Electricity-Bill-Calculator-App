import { useEffect, useRef } from "react";
import { View, Text, Animated, Easing, StyleSheet, Platform } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useThemedStyles } from "../../Theme";

const CARD_HEIGHT = 132;
const WAVE_HEIGHT = 24;

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
  return {
    card: {
      position: "relative",
      height: CARD_HEIGHT,
      borderRadius: 20,
      backgroundColor: colors.surface,
      overflow: "hidden",
      justifyContent: "space-between",
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.lg,
    },
    liquidLayer: {
      position: "absolute",
      left: 0,
      right: 0,
      top: -WAVE_HEIGHT,
      height: CARD_HEIGHT + WAVE_HEIGHT + 8,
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
      flex: 1,
      justifyContent: "space-between",
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    label: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
      color: "rgba(0, 0, 0, 0.72)",
    },
    cyclePill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: "rgba(255, 255, 255, 0.32)",
    },
    cyclePillText: {
      fontFamily: fonts.bold,
      fontSize: 11,
      lineHeight: 15,
      color: colors.onPrimary,
    },
    valueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
    },
    value: {
      ...typography.displayLg,
      fontSize: 38,
      lineHeight: 44,
      color: colors.onPrimary,
      fontVariant: ["tabular-nums"],
    },
    unit: {
      fontFamily: fonts.bold,
      fontSize: 15,
      lineHeight: 20,
      color: "rgba(0, 0, 0, 0.72)",
    },
  };
};

const UnitsLiquidCard = ({
  units = 0,
  monthLabel = "This month",
  animationKey = 0,
}) => {
  const styles = useThemedStyles(createStyles);
  const fillTranslateY = useRef(new Animated.Value(CARD_HEIGHT)).current;
  const waveShift = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fillTranslateY.setValue(CARD_HEIGHT);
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

  return (
    <View style={styles.card}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.liquidLayer,
          { transform: [{ translateY: fillTranslateY }] },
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
              fill="#76B900"
            />
          </Svg>
        </Animated.View>
        <View style={styles.liquidBody} />
      </Animated.View>

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.label} maxFontSizeMultiplier={1.3}>
            Units consumed
          </Text>
          <View style={styles.cyclePill}>
            <Text style={styles.cyclePillText} maxFontSizeMultiplier={1.25}>
              {monthLabel}
            </Text>
          </View>
        </View>

        <View style={styles.valueRow}>
          <Text style={styles.value} maxFontSizeMultiplier={1.25}>
            {units}
          </Text>
          <Text style={styles.unit} maxFontSizeMultiplier={1.25}>
            kWh
          </Text>
        </View>
      </View>
    </View>
  );
};

export default UnitsLiquidCard;
