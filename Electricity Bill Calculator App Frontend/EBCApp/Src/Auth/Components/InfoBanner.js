import { useEffect, useRef } from "react";
import { Text, Animated, Platform } from "react-native";
import { useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, spacing, fonts } = theme;
  return {
    banner: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: 16,
      marginBottom: spacing.lg,
      alignItems: "center",
      justifyContent: "center",
    },
    bannerError: {
      backgroundColor: "#DC2626",
    },
    bannerSuccess: {
      backgroundColor: "#3F8500",
    },
    bannerText: {
      fontFamily: fonts.bold,
      fontSize: 14,
      lineHeight: 20,
      textAlign: "center",
    },
    bannerTextError: {
      color: "#FFFFFF",
    },
    bannerTextSuccess: {
      color: "#FFFFFF",
    },
  };
};

const InfoBanner = ({ type, message, onHide, autoDismissMs = 3000 }) => {
  const styles = useThemedStyles(createStyles);
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);
  const onHideRef = useRef(onHide);

  useEffect(() => {
    onHideRef.current = onHide;
  }, [onHide]);

  useEffect(() => {
    if (!type) return;

    opacity.setValue(0);
    Animated.timing(opacity, {
      toValue: 1,
      duration: 220,
      useNativeDriver: Platform.OS !== "web",
    }).start();

    if (autoDismissMs > 0) {
      timerRef.current = setTimeout(() => {
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: Platform.OS !== "web",
        }).start(() => onHideRef.current?.());
      }, autoDismissMs);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [type, message, autoDismissMs, opacity]);

  if (!type) return null;

  const isError = type === "error";

  const safeMessage =
    typeof message === "string" && message.trim()
      ? message
      : "Something went wrong.";

  return (
    <Animated.View
      style={[
        styles.banner,
        isError ? styles.bannerError : styles.bannerSuccess,
        { opacity },
      ]}
    >
      <Text
        style={[
          styles.bannerText,
          isError ? styles.bannerTextError : styles.bannerTextSuccess,
        ]}
        maxFontSizeMultiplier={1.3}
      >
        {safeMessage}
      </Text>
    </Animated.View>
  );
};

export default InfoBanner;
