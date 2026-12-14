import { useEffect, useRef, useState } from "react";
import { Animated, Easing, AccessibilityInfo, Platform } from "react-native";

import useGoogleSignInFlow from "../../Common/Hooks/useGoogleSignInFlow";

const useWelcomeScreen = ({ navigation } = {}) => {
  const bottomBarSlide = useRef(new Animated.Value(0)).current;
  const contentFade = useRef(new Animated.Value(0)).current;

  const [banner, setBanner] = useState({ type: null, message: "" });

  const hideBanner = () => {
    setBanner({ type: null, message: "" });
  };

  const { handleGoogleSignIn: handleContinueWithGoogle, isGoogleLoading } =
    useGoogleSignInFlow({
      navigation,
      onError: (message) => setBanner({ type: "error", message }),
      onClearError: () => setBanner({ type: null, message: "" }),
    });

  useEffect(() => {
    let active = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!active) return;

        if (reduceMotion) {
          bottomBarSlide.setValue(1);
          contentFade.setValue(1);
          return;
        }

        Animated.timing(bottomBarSlide, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: Platform.OS !== "web",
          easing: Easing.out(Easing.cubic),
        }).start();

        Animated.timing(contentFade, {
          toValue: 1,
          duration: 500,
          delay: 550,
          useNativeDriver: Platform.OS !== "web",
        }).start();
      })
      .catch(() => {
        if (!active) return;
        Animated.timing(bottomBarSlide, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: Platform.OS !== "web",
          easing: Easing.out(Easing.cubic),
        }).start();

        Animated.timing(contentFade, {
          toValue: 1,
          duration: 500,
          delay: 550,
          useNativeDriver: Platform.OS !== "web",
        }).start();
      });

    return () => {
      active = false;
    };
  }, [bottomBarSlide, contentFade]);

  const handleContinueWithEmail = () => {
    navigation?.navigate("SignUpScreen");
  };

  return {
    bottomBarSlide,
    contentFade,
    banner,
    isGoogleLoading,
    handleContinueWithGoogle,
    handleContinueWithEmail,
    hideBanner,
  };
};

export default useWelcomeScreen;
