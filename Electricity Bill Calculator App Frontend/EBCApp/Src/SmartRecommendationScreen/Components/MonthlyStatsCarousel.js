import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  Animated,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { useTheme, useThemedStyles } from "../../Theme";

const CARD_SPACING = 12;

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography, fonts } = theme;
  return {
    wrap: {
      marginBottom: spacing.lg,
    },
    sectionHeader: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.sm,
    },
    sectionTitle: {
      ...typography.cardTitle,
      color: colors.text,
    },
    list: {
      overflow: "visible",
    },
    cardOuter: {
      paddingVertical: 10,
    },
    cardShadow: {
      borderRadius: 20,
      backgroundColor: colors.surface,
      ...Platform.select({
        ios: {
          shadowColor: isDark ? colors.primary : "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.22 : 0.14,
          shadowRadius: 16,
        },
        android: {
          elevation: 8,
        },
        default: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.3 : 0.14,
          shadowRadius: 16,
        },
      }),
    },
    cardClip: {
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.primary,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xl,
      minHeight: 146,
      justifyContent: "space-between",
    },
    label: {
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: colors.textMuted,
      marginBottom: spacing.sm,
    },
    valueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 6,
      flexWrap: "wrap",
    },
    value: {
      ...typography.displayLg,
      fontSize: 32,
      lineHeight: 38,
      color: colors.text,
      fontVariant: ["tabular-nums"],
    },
    unit: {
      fontFamily: fonts.regular,
      fontSize: 14,
      lineHeight: 20,
      color: colors.textMuted,
    },
    caption: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
      marginTop: spacing.xs,
    },
    blurOverlay: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: isDark
        ? "rgba(16, 16, 16, 0.56)"
        : "rgba(255, 255, 255, 0.65)",
    },
  };
};

const CarouselCard = ({
  item,
  index,
  scrollX,
  cardWidth,
  snapInterval,
  isDark,
  colors,
  styles,
}) => {
  const inputRange = [
    (index - 1) * snapInterval,
    index * snapInterval,
    (index + 1) * snapInterval,
  ];

  const scale = scrollX.interpolate({
    inputRange,
    outputRange: [0.84, 1, 0.84],
    extrapolate: "clamp",
  });

  const cardOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.55, 1, 0.55],
    extrapolate: "clamp",
  });

  const blurOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [1, 0, 1],
    extrapolate: "clamp",
  });

  const captionColor =
    item.tone === "error"
      ? isDark
        ? "#FCA5A5"
        : "#DC2626"
      : item.tone === "warning"
        ? isDark
          ? colors.warningBright
          : "#B45309"
        : item.tone === "primary"
          ? isDark
            ? colors.primary
            : colors.primaryPressed
          : colors.textMuted;

  return (
    <View style={[styles.cardOuter, { width: cardWidth, marginRight: CARD_SPACING }]}>
      <Animated.View
        style={[
          styles.cardShadow,
          {
            opacity: cardOpacity,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.cardClip}>
          <Text
            style={styles.label}
            numberOfLines={2}
            maxFontSizeMultiplier={1.3}
          >
            {item.label}
          </Text>

          <View>
            <View style={styles.valueRow}>
              <Text
                style={styles.value}
                numberOfLines={1}
                maxFontSizeMultiplier={1.25}
              >
                {item.value}
              </Text>
              {item.unit ? (
                <Text style={styles.unit} maxFontSizeMultiplier={1.25}>
                  {item.unit}
                </Text>
              ) : null}
            </View>

            {item.caption ? (
              <Text
                style={[styles.caption, { color: captionColor }]}
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
              >
                {item.caption}
              </Text>
            ) : null}
          </View>

          {/* Frosted blur overlay fades out cleanly when centered */}
          <Animated.View
            pointerEvents="none"
            style={[styles.blurOverlay, { opacity: blurOpacity }]}
          >
            <BlurView
              intensity={isDark ? 80 : 90}
              tint={isDark ? "dark" : "light"}
              experimentalBlurMethod="dimezisBlurView"
              style={StyleSheet.absoluteFillObject}
            />
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
};

const MonthlyStatsCarousel = ({ items = [] }) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();

  const containerWidth = Math.min(windowWidth, 560);
  const cardWidth = Math.round(containerWidth * 0.66);
  const snapInterval = cardWidth + CARD_SPACING;
  const sideInset = Math.max(0, Math.round((containerWidth - cardWidth) / 2));

  const baseCount = items.length;
  const loopedData = useMemo(() => {
    if (baseCount === 0) return [];
    return [
      ...items.map((item, i) => ({ ...item, _loopKey: `a-${i}` })),
      ...items.map((item, i) => ({ ...item, _loopKey: `b-${i}` })),
      ...items.map((item, i) => ({ ...item, _loopKey: `c-${i}` })),
    ];
  }, [items, baseCount]);

  const initialIndex = baseCount;
  const listRef = useRef(null);
  const scrollX = useRef(
    new Animated.Value(initialIndex * snapInterval),
  ).current;

  useEffect(() => {
    if (baseCount === 0) return;
    const targetOffset = initialIndex * snapInterval;
    scrollX.setValue(targetOffset);
    listRef.current?.scrollToOffset({ offset: targetOffset, animated: false });
  }, [baseCount, initialIndex, snapInterval, scrollX]);

  const handleMomentumScrollEnd = useCallback(
    (event) => {
      if (baseCount === 0) return;
      const offsetX = event.nativeEvent.contentOffset.x;
      const rawIndex = Math.round(offsetX / snapInterval);

      if (rawIndex < baseCount || rawIndex >= baseCount * 2) {
        const normalized = ((rawIndex % baseCount) + baseCount) % baseCount;
        const middleIndex = baseCount + normalized;
        const targetOffset = middleIndex * snapInterval;
        listRef.current?.scrollToOffset({
          offset: targetOffset,
          animated: false,
        });
        scrollX.setValue(targetOffset);
      }
    },
    [baseCount, snapInterval, scrollX],
  );

  const getItemLayout = useCallback(
    (_, index) => ({
      length: snapInterval,
      offset: snapInterval * index,
      index,
    }),
    [snapInterval],
  );

  const onScroll = useMemo(
    () =>
      Animated.event(
        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
        { useNativeDriver: true },
      ),
    [scrollX],
  );

  const renderItem = useCallback(
    ({ item, index }) => (
      <CarouselCard
        item={item}
        index={index}
        scrollX={scrollX}
        cardWidth={cardWidth}
        snapInterval={snapInterval}
        isDark={isDark}
        colors={colors}
        styles={styles}
      />
    ),
    [scrollX, cardWidth, snapInterval, isDark, colors, styles],
  );

  if (baseCount === 0) return null;

  return (
    <View style={styles.wrap}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>
          Monthly Cycle Statistics
        </Text>
      </View>

      <Animated.FlatList
        ref={listRef}
        data={loopedData}
        keyExtractor={(item) => item._loopKey}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        decelerationRate="fast"
        snapToInterval={snapInterval}
        snapToAlignment="start"
        disableIntervalMomentum
        getItemLayout={getItemLayout}
        initialScrollIndex={initialIndex}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.list}
        contentContainerStyle={{
          paddingLeft: sideInset,
          paddingRight: Math.max(0, sideInset - CARD_SPACING),
        }}
      />
    </View>
  );
};

export default MonthlyStatsCarousel;
