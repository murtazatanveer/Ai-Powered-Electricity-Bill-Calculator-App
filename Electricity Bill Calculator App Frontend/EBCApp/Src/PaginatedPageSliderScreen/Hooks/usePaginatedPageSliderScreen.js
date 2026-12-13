import { useCallback, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";

import OnboardingSlide from "../Components/OnboardingSlide";
import ONBOARDING_SLIDES from "../Utils/slidesData";

const TOTAL_SLIDES = ONBOARDING_SLIDES.length;

const usePaginatedPageSliderScreen = ({ navigation } = {}) => {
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

  return {
    width,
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
  };
};

export default usePaginatedPageSliderScreen;
