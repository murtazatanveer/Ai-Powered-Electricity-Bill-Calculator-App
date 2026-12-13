import { useWindowDimensions } from "react-native";

const useHeroDimensions = (maxWidth = null) => {
  const { width: windowWidth } = useWindowDimensions();
  const effectiveWidth = maxWidth ? Math.min(windowWidth, maxWidth) : windowWidth;
  const heroHeight = Math.round(effectiveWidth * (9 / 16));

  return {
    windowWidth,
    heroHeight,
  };
};

export default useHeroDimensions;
