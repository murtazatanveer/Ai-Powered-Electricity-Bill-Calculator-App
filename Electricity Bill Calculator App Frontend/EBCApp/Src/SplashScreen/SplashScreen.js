import { useEffect, useRef } from "react";
import { Animated, StatusBar } from "react-native";
import { useTheme, useThemedStyles } from "../Theme";
import BrandHeader from "../Common/Components/BrandHeader";
import { auth } from "../Config/FirebaseConfig";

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
  const scaleValue = useRef(new Animated.Value(0.85)).current;
  const opacityValue = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let timerDone = false;
    let authResolved = false;
    let targetRoute = "WelcomeScreen";
    let navigated = false;

    const finishSplash = () => {
      if (navigated || !timerDone || !authResolved) return;
      navigated = true;
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        navigation?.replace(targetRoute);
      });
    };

    const unsubscribe = auth.onAuthStateChanged((user) => {
      targetRoute =
        user && user.emailVerified ? "BillDataScreen" : "WelcomeScreen";
      authResolved = true;
      finishSplash();
    });

    Animated.parallel([
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
      Animated.timing(opacityValue, {
        toValue: 1,
        duration: 750,
        useNativeDriver: true,
      }),
    ]).start();

    const timer = setTimeout(() => {
      timerDone = true;
      finishSplash();
    }, 2700);

    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [navigation, scaleValue, opacityValue, screenOpacity]);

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
