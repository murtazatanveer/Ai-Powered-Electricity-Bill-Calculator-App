import { useEffect, useRef } from "react";
import {
  View,
  Text,
  Platform,
  StyleSheet,
  Animated,
  Modal,
  Pressable,
} from "react-native";
import ModalBackdrop from "./ModalBackdrop";
import { useTheme, useThemedStyles } from "../../Theme";
import PrimaryButton from "./PrimaryButton";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography } = theme;
  return {
    backdrop: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
    },
    card: {
      width: "100%",
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: isDark
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(15, 23, 42, 0.10)",
      padding: spacing.xl,
      ...Platform.select({
        ios: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 14 },
          shadowOpacity: isDark ? 0.52 : 0.22,
          shadowRadius: 28,
        },
        android: {
          elevation: 18,
        },
        default: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 14 },
          shadowOpacity: isDark ? 0.52 : 0.22,
          shadowRadius: 28,
        },
      }),
    },
    title: {
      ...typography.headingMd,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    message: {
      ...typography.bodySm,
      color: colors.textMuted,
      lineHeight: 21,
    },
    childrenWrap: {
      width: "100%",
      marginTop: spacing.md,
    },
    button: {
      width: "100%",
      marginTop: spacing.xl,
      borderRadius: 16,
    },
  };
};

const InfoPopup = ({
  visible,
  title = "Heads up",
  message = "",
  buttonTitle = "Got it",
  onClose,
  children,
}) => {
  const { isDark } = useTheme();
  const styles = useThemedStyles(createStyles);

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const scaleValue = useRef(new Animated.Value(0.92)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      backdropOpacity.setValue(0);
      scaleValue.setValue(0.92);
      cardOpacity.setValue(0);

      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.spring(scaleValue, {
          toValue: 1,
          useNativeDriver: Platform.OS !== "web",
          damping: 18,
          stiffness: 200,
          mass: 0.8,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, scaleValue, cardOpacity]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(scaleValue, {
        toValue: 0.94,
        duration: 160,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(cardOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start(() => onClose?.());
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <ModalBackdrop />

        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityLabel="Close dialog"
        />

        <Animated.View
          style={[
            styles.card,
            {
              opacity: cardOpacity,
              transform: [{ scale: scaleValue }],
            },
          ]}
        >
          <Text style={styles.title} maxFontSizeMultiplier={1.3}>
            {title}
          </Text>

          {message ? (
            <Text style={styles.message} maxFontSizeMultiplier={1.35}>
              {message}
            </Text>
          ) : null}

          {children ? (
            <View style={styles.childrenWrap}>{children}</View>
          ) : null}

          <PrimaryButton
            title={buttonTitle}
            onPress={handleClose}
            style={styles.button}
          />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default InfoPopup;
