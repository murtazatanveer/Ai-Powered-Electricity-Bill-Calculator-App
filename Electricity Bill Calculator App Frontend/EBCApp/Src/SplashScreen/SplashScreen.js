import { Animated, StatusBar } from "react-native";
import { useTheme, useThemedStyles } from "../Theme";
import BrandHeader from "../Common/Components/BrandHeader";
import useSplashScreen from "./Hooks/useSplashScreen";

const createStyles = (theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.canvas,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xl,
  },
});

const SplashScreen = ({ navigation }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { scaleValue, opacityValue, screenOpacity } = useSplashScreen({ navigation });

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <Animated.View
        style={[
          styles.centerContent,
          {
            transform: [{ scale: scaleValue }],
            opacity: opacityValue,
          },
        ]}
      >
        <BrandHeader logoSize={250} onDark={isDark} />
      </Animated.View>
    </Animated.View>
  );
};

export default SplashScreen;
