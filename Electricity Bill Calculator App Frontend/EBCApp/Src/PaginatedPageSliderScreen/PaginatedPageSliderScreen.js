import { View, Text, FlatList, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import PrimaryButton from "../Common/Components/PrimaryButton";
import SegmentedProgressBar from "./Components/SegmentedProgressBar";
import usePaginatedPageSliderScreen from "./Hooks/usePaginatedPageSliderScreen";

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
  const {
    listRef,
    activeIndex,
    isLastSlide,
    currentSlide,
    handleNext,
    handleContinue,
    getItemLayout,
    renderItem,
    slides: ONBOARDING_SLIDES,
    totalSlides: TOTAL_SLIDES,
  } = usePaginatedPageSliderScreen({ navigation });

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
