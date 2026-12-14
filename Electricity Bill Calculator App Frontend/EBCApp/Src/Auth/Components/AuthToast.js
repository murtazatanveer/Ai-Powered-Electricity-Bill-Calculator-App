import { useEffect, useRef } from "react";
import { Animated, Text, View, AccessibilityInfo, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, isDark, typography, spacing } = theme;
  return {
    overlay: {
      position: "absolute",
      left: spacing.lg,
      right: spacing.lg,
      alignItems: "center",
      zIndex: 50,
    },
    pill: {
      paddingVertical: 11,
      paddingHorizontal: 18,
      borderRadius: 999,
      // Strict Light Mode rule: green pill with black ink (no dark/black background in Light Mode)
      backgroundColor: isDark ? colors.surface : colors.primary,
      borderWidth: 1,
      borderColor: isDark ? colors.primary : colors.primaryPressed,
      maxWidth: 340,
    },
    text: {
      ...typography.buttonSm,
      color: isDark ? colors.onDark : colors.onPrimary,
      textAlign: "center",
    },
  };
};

const AuthToast = ({ message, visible, onHide, durationMs = 2400 }) => {
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;
  const onHideRef = useRef(onHide);

  useEffect(() => {
    onHideRef.current = onHide;
  }, [onHide]);

  useEffect(() => {
    if (!visible || !message) return;

    let active = true;
    let timer = null;

    const showAndSchedule = (reduceMotion) => {
      if (!active) return;

      if (reduceMotion) {
        opacity.setValue(1);
        translateY.setValue(0);
      } else {
        opacity.setValue(0);
        translateY.setValue(12);
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 180,
            useNativeDriver: Platform.OS !== "web",
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 180,
            useNativeDriver: Platform.OS !== "web",
          }),
        ]).start();
      }

      timer = setTimeout(() => {
        if (!active) return;
        if (reduceMotion) {
          opacity.setValue(0);
          onHideRef.current?.();
          return;
        }
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 160,
            useNativeDriver: Platform.OS !== "web",
          }),
          Animated.timing(translateY, {
            toValue: 8,
            duration: 160,
            useNativeDriver: Platform.OS !== "web",
          }),
        ]).start(() => {
          if (active) onHideRef.current?.();
        });
      }, durationMs);
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .then(showAndSchedule)
      .catch(() => showAndSchedule(false));

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [visible, message, durationMs, opacity, translateY]);

  if (!visible || !message) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.overlay, { bottom: Math.max(insets.bottom, 16) + 12 }]}
    >
      <Animated.View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.pill, { opacity, transform: [{ translateY }] }]}
      >
        <Text style={styles.text} maxFontSizeMultiplier={1.3}>
          {message}
        </Text>
      </Animated.View>
    </View>
  );
};

export default AuthToast;
