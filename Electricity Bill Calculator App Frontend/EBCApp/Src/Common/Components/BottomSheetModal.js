import { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  Easing,
  Modal,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ModalBackdrop from "./ModalBackdrop";
import { useTheme, useThemedStyles } from "../../Theme";

const MODAL_START_OFFSET = 600;

const createStyles = (theme) => {
  const { colors, spacing, typography, elevation } = theme;
  return {
    backdrop: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: "flex-end",
    },
    dismiss: {
      ...StyleSheet.absoluteFillObject,
    },
    sheet: {
      position: "relative",
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xl,
      flexShrink: 1,
      overflow: "hidden",
      ...elevation.stickyChrome,
    },
    bodyWrap: {
      flexShrink: 1,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: spacing.md,
      marginBottom: spacing.md,
    },
    headerRowCenter: {
      justifyContent: "center",
    },
    headerText: {
      flex: 1,
    },
    headerTextCenter: {
      alignItems: "center",
      paddingHorizontal: spacing.xxl,
    },
    title: {
      ...typography.headingMd,
      color: colors.text,
    },
    subtitle: {
      ...typography.bodySm,
      color: colors.textMuted,
      marginTop: 2,
    },
    textCenter: {
      textAlign: "center",
    },
    closeBtn: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      minHeight: 36,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    closeBtnIcon: {
      width: 36,
      height: 36,
      paddingHorizontal: 0,
      paddingVertical: 0,
    },
    closeBtnAbsolute: {
      position: "absolute",
      right: 0,
      top: 0,
    },
    closeBtnPressed: {
      borderColor: colors.primary,
    },
    closeBtnText: {
      ...typography.captionSm,
      color: colors.text,
    },
  };
};

const BottomSheetModal = ({
  visible,
  onClose,
  title,
  subtitle,
  headerAlign = "left",
  closeIcon = null,
  closeAccessibilityLabel = "Close",
  children,
}) => {
  const { colors, isDark, theme } = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const sheetBottomPadding = theme.spacing.xl + insets.bottom;
  const maxSheetHeight = Math.round(windowHeight * 0.82);
  const maxBodyHeight = Math.max(
    180,
    Math.round(windowHeight * 0.65) - insets.bottom,
  );
  const isCentered = headerAlign === "center";
  const translateY = useRef(new Animated.Value(MODAL_START_OFFSET)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      translateY.setValue(MODAL_START_OFFSET);
      backdropOpacity.setValue(0);

      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: Platform.OS !== "web",
          damping: 22,
          stiffness: 160,
          mass: 0.9,
        }),
      ]).start();
    }
  }, [visible, translateY, backdropOpacity]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(translateY, {
        toValue: MODAL_START_OFFSET,
        duration: 220,
        useNativeDriver: Platform.OS !== "web",
        easing: Easing.in(Easing.cubic),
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
          style={styles.dismiss}
          onPress={handleClose}
          accessibilityLabel="Close modal backdrop"
        />
        <Animated.View
          style={[
            styles.sheet,
            {
              maxHeight: maxSheetHeight,
              paddingBottom: sheetBottomPadding,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={[styles.headerRow, isCentered && styles.headerRowCenter]}>
            <View
              style={[styles.headerText, isCentered && styles.headerTextCenter]}
            >
              {title ? (
                <Text
                  style={[styles.title, isCentered && styles.textCenter]}
                  maxFontSizeMultiplier={1.3}
                >
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text
                  style={[styles.subtitle, isCentered && styles.textCenter]}
                  maxFontSizeMultiplier={1.3}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel={closeAccessibilityLabel}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [
                styles.closeBtn,
                closeIcon && styles.closeBtnIcon,
                isCentered && styles.closeBtnAbsolute,
                pressed && styles.closeBtnPressed,
              ]}
            >
              {closeIcon ? (
                <Ionicons name={closeIcon} size={20} color={colors.text} />
              ) : (
                <Text style={styles.closeBtnText} maxFontSizeMultiplier={1.25}>
                  Close
                </Text>
              )}
            </Pressable>
          </View>
          <View style={[styles.bodyWrap, { maxHeight: maxBodyHeight }]}>
            {children}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default BottomSheetModal;
