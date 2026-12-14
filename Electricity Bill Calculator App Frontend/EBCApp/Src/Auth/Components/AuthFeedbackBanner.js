import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  Text,
  View,
  AccessibilityInfo,
  Platform,
} from "react-native";
import { useTheme, useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { isDark, spacing, typography, fonts } = theme;
  return {
    container: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 14,
      borderWidth: 1,
      marginBottom: spacing.md,
      gap: spacing.sm,
    },
    errorContainer: {
      backgroundColor: isDark ? "#261214" : "#FEF2F2",
      borderColor: isDark ? "#6B1D22" : "#FECACA",
    },
    successContainer: {
      backgroundColor: isDark ? "#132206" : "#F3FAE8",
      borderColor: isDark ? "#3B6600" : "#C9E88F",
    },
    content: {
      flex: 1,
    },
    message: {
      ...typography.bodySm,
      fontSize: 13,
      lineHeight: 19,
    },
    errorMessage: {
      color: isDark ? "#FCA5A5" : "#991B1B",
    },
    successMessage: {
      color: isDark ? "#D4F58C" : "#2D5E00",
    },
    actionButton: {
      alignSelf: "flex-start",
      marginTop: 6,
      paddingVertical: 2,
    },
    actionText: {
      fontFamily: fonts.bold,
      fontSize: 13,
      lineHeight: 18,
    },
    errorActionText: {
      color: isDark ? "#FCA5A5" : "#991B1B",
    },
    successActionText: {
      color: isDark ? "#D4F58C" : "#2D5E00",
    },
    actionDisabled: {
      opacity: 0.6,
    },
    dismissButton: {
      minWidth: 28,
      minHeight: 28,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 14,
    },
    dismissText: {
      fontFamily: fonts.bold,
      fontSize: 16,
      lineHeight: 18,
    },
    errorDismissText: {
      color: isDark ? "#FCA5A5" : "#991B1B",
    },
    successDismissText: {
      color: isDark ? "#D4F58C" : "#2D5E00",
    },
  };
};

const AuthFeedbackBanner = ({
  type,
  message,
  onDismiss,
  actionLabel,
  onAction,
  actionDisabled = false,
}) => {
  const styles = useThemedStyles(createStyles);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-6)).current;

  useEffect(() => {
    if (!type) return;

    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!active) return;
        if (reduceMotion) {
          opacity.setValue(1);
          translateY.setValue(0);
          return;
        }
        opacity.setValue(0);
        translateY.setValue(-6);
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
      })
      .catch(() => {
        if (!active) return;
        opacity.setValue(1);
        translateY.setValue(0);
      });

    return () => {
      active = false;
    };
  }, [type, message, opacity, translateY]);

  if (!type) return null;

  const isError = type === "error";
  const safeMessage =
    typeof message === "string" && message.trim()
      ? message.trim()
      : "Something went wrong. Please try again.";

  return (
    <Animated.View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        isError ? styles.errorContainer : styles.successContainer,
        { opacity, transform: [{ translateY }] },
      ]}
    >
      <View style={styles.content}>
        <Text
          style={[
            styles.message,
            isError ? styles.errorMessage : styles.successMessage,
          ]}
          maxFontSizeMultiplier={1.35}
        >
          {safeMessage}
        </Text>
        {actionLabel && onAction ? (
          <Pressable
            onPress={onAction}
            disabled={actionDisabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: actionDisabled }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.actionButton, actionDisabled && styles.actionDisabled]}
          >
            <Text
              style={[
                styles.actionText,
                isError ? styles.errorActionText : styles.successActionText,
              ]}
              maxFontSizeMultiplier={1.3}
            >
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
      {onDismiss ? (
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss message"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.dismissButton}
        >
          <Text
            style={[
              styles.dismissText,
              isError ? styles.errorDismissText : styles.successDismissText,
            ]}
          >
            ×
          </Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
};

export default AuthFeedbackBanner;
