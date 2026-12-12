import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import PrimaryButton from "../Common/Components/PrimaryButton";
import SegmentedProgressBar from "./Components/SegmentedProgressBar";
import OnboardingSlide from "./Components/OnboardingSlide";
import ONBOARDING_SLIDES from "./Utils/slidesData";

const TOTAL_SLIDES = ONBOARDING_SLIDES.length;

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    headerWrap: {
      width: "100%",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: spacing.sm,
      alignItems: "center",
    },
    headerInner: {
      width: "100%",
      maxWidth: 440,
      gap: spacing.sm,
    },
    stepRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    stepLabel: {
      ...typography.captionXs,
      fontSize: 12,
      lineHeight: 16,
      color: colors.primary,
    },
    sliderWrap: {
      flex: 1,
    },
    footerWrap: {
      width: "100%",
      minHeight: 88,
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.xl,
      paddingTop: spacing.sm,
      alignItems: "center",
      justifyContent: "center",
    },
    footerInner: {
      width: "100%",
      maxWidth: 440,
    },
    ctaButton: {
      width: "100%",
      borderRadius: 16,
    },
  };
};

const PaginatedPageSliderScreen = ({ navigation }) => {
  const { theme, colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width } = useWindowDimensions();
  const listRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLastSlide = activeIndex === TOTAL_SLIDES - 1;
  const currentSlide = ONBOARDING_SLIDES[activeIndex] || ONBOARDING_SLIDES[0];

  const goToIndex = useCallback(
    (nextIndex) => {
      const clamped = Math.max(0, Math.min(nextIndex, TOTAL_SLIDES - 1));
      setActiveIndex(clamped);
      listRef.current?.scrollToOffset({
        offset: clamped * width,
        animated: true,
      });
    },
    [width],
  );

  const handleNext = useCallback(() => {
    if (activeIndex < TOTAL_SLIDES - 1) {
      goToIndex(activeIndex + 1);
    }
  }, [activeIndex, goToIndex]);

  const handleContinue = useCallback(() => {
    if (navigation?.replace) {
      navigation.replace("BillDataScreen");
    } else {
      navigation?.navigate?.("BillDataScreen");
    }
  }, [navigation]);

  const getItemLayout = useCallback(
    (_, index) => ({
      length: width,
      offset: width * index,
      index,
    }),
    [width],
  );

  const renderItem = useCallback(
    ({ item }) => <OnboardingSlide slide={item} width={width} />,
    [width],
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      {/* 1. Top 4-part Segmented Progress Bar + per-slide header label */}
      <View style={styles.headerWrap}>
        <View style={styles.headerInner}>
          <SegmentedProgressBar
            total={TOTAL_SLIDES}
            activeIndex={activeIndex}
          />
          <View style={styles.stepRow}>
            <Text style={styles.stepLabel} numberOfLines={1}>
              {currentSlide.title}
            </Text>
          </View>
        </View>
      </View>

      {/* 2 & 3. Button-driven Slides (Image + Title & Description) */}
      <View style={styles.sliderWrap}>
        <FlatList
          ref={listRef}
          data={ONBOARDING_SLIDES}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          scrollEnabled={false}
          bounces={false}
          showsHorizontalScrollIndicator={false}
          getItemLayout={getItemLayout}
          extraData={activeIndex}
        />
      </View>

      {/* 4. Bottom CTA: Next on Slides 1–3, Continue on Slide 4 */}
      <View style={styles.footerWrap}>
        <View style={styles.footerInner}>
          <PrimaryButton
            title={isLastSlide ? "Continue" : "Next"}
            onPress={isLastSlide ? handleContinue : handleNext}
            iconName="arrow-forward"
            style={styles.ctaButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

export default PaginatedPageSliderScreen;
