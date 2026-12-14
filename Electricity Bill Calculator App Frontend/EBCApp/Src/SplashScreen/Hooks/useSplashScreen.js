import { useEffect, useRef } from "react";
import { Animated, Platform } from "react-native";

import { auth } from "../../Config/FirebaseConfig";

const useSplashScreen = ({ navigation } = {}) => {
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
        useNativeDriver: Platform.OS !== "web",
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
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(opacityValue, {
        toValue: 1,
        duration: 750,
        useNativeDriver: Platform.OS !== "web",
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

  return { scaleValue, opacityValue, screenOpacity };
};

export default useSplashScreen;
