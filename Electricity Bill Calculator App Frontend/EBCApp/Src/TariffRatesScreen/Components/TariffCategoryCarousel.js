import { useCallback, useMemo, useRef } from "react";
import {
  View,
  Animated,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { useTheme, useThemedStyles } from "../../Theme";
import { getCategoryColors } from "../Utils/tariffColors";
import CategoryCard from "./CategoryCard";

const CARD_SPACING = 12;

const createStyles = (theme) => {
  const { colors, isDark, spacing } = theme;
  return {
    wrap: {
      marginBottom: spacing.xs,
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

const CarouselTariffItem = ({
  item,
  index,
  scrollX,
  cardWidth,
  snapInterval,
  isLast,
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
    outputRange: [0.88, 1, 0.88],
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

  const categoryColors = getCategoryColors(item.key, colors);

  return (
    <View
      style={[
        styles.cardOuter,
        { width: cardWidth, marginRight: isLast ? 0 : CARD_SPACING },
      ]}
    >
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
          <CategoryCard
            categoryKey={item.key}
            colors={categoryColors}
            slabs={item.slabs}
          />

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

const TariffCategoryCarousel = ({ categories = [] }) => {
  const { colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();

  const containerWidth = Math.min(windowWidth, 560);
  const cardWidth = Math.round(containerWidth * 0.82);
  const snapInterval = cardWidth + CARD_SPACING;
  const sideInset = Math.max(0, Math.round((containerWidth - cardWidth) / 2));

  const scrollX = useRef(new Animated.Value(0)).current;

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
      <CarouselTariffItem
        item={item}
        index={index}
        scrollX={scrollX}
        cardWidth={cardWidth}
        snapInterval={snapInterval}
        isLast={index === categories.length - 1}
        isDark={isDark}
        colors={colors}
        styles={styles}
      />
    ),
    [scrollX, cardWidth, snapInterval, categories.length, isDark, colors, styles],
  );

  if (categories.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Animated.FlatList
        data={categories}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        decelerationRate="fast"
        snapToInterval={snapInterval}
        snapToAlignment="start"
        disableIntervalMomentum
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.list}
        contentContainerStyle={{
          paddingHorizontal: sideInset,
          alignItems: "flex-start",
        }}
      />
    </View>
  );
};

export default TariffCategoryCarousel;
