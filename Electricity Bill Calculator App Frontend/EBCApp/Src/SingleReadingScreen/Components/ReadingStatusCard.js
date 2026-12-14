import { useEffect, useRef, useState } from "react";
import { View, Text, Animated, Easing, StyleSheet, Platform } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme, useThemedStyles } from "../../Theme";
import {
  formatCurrency,
  formatReadingDate,
} from "../../ReadingsScreen/Utils/formatMonthYear";

const DEFAULT_CARD_HEIGHT = 240;
const WAVE_HEIGHT = 24;

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
  return {
    card: {
      position: "relative",
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: spacing.lg,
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
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    label: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
      color: "rgba(0, 0, 0, 0.72)",
    },
    statusTag: {
      paddingHorizontal: spacing.md,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: "rgba(255, 255, 255, 0.32)",
    },
    statusText: {
      fontFamily: fonts.bold,
      fontSize: 11,
      lineHeight: 15,
      color: colors.onPrimary,
    },
    total: {
      ...typography.displayXl,
      fontSize: 38,
      lineHeight: 46,
      color: colors.onPrimary,
      marginVertical: spacing.md,
      minHeight: 46,
      fontVariant: ["tabular-nums"],
    },
    metaRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    tag: {
      paddingHorizontal: spacing.md,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: "rgba(255, 255, 255, 0.32)",
    },
    tagText: {
      ...typography.captionXs,
      fontFamily: fonts.bold,
      color: colors.onPrimary,
    },
    divider: {
      height: 1,
      backgroundColor: "rgba(0, 0, 0, 0.14)",
      marginVertical: spacing.md,
    },
    updatedRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    updatedLabel: {
      ...typography.bodySm,
      fontFamily: fonts.bold,
      color: "rgba(0, 0, 0, 0.72)",
    },
    updatedValue: {
      ...typography.bodyStrong,
      color: colors.onPrimary,
    },
  };
};

const MetaTag = ({ text, styles }) => (
  <View style={styles.tag}>
    <Text style={styles.tagText}>{text}</Text>
  </View>
);

const ReadingStatusCard = ({ reading, animationKey = 0 }) => {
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

  const updatedValue = reading.statusUpdated === true ? "Yes" : "No";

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
        <View style={styles.topRow}>
          <Text style={styles.label}>TOTAL BILL</Text>
          <View style={styles.statusTag}>
            <Text style={styles.statusText}>{reading.status}</Text>
          </View>
        </View>

        <Text style={styles.total}>{formatCurrency(reading.totalBill)}</Text>

        <View style={styles.metaRow}>
          <MetaTag text={`${reading.consumedUnits} kWh`} styles={styles} />
          <MetaTag text={formatReadingDate(reading.createdAt)} styles={styles} />
        </View>

        <View style={styles.divider} />

        <View style={styles.updatedRow}>
          <Text style={styles.updatedLabel}>Status Updated</Text>
          <Text style={styles.updatedValue}>{updatedValue}</Text>
        </View>
      </View>
    </View>
  );
};

export default ReadingStatusCard;
