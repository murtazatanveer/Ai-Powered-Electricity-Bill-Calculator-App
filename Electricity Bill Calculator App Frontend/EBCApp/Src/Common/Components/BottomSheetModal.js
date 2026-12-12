import { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Animated,
  Easing,
  Modal,
} from "react-native";
import { useThemedStyles } from "../../Theme";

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
      maxHeight: "82%",
      overflow: "hidden",
      ...elevation.stickyChrome,
    },
    headerRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: spacing.md,
      marginBottom: spacing.md,
    },
    headerText: {
      flex: 1,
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
    closeBtnPressed: {
      borderColor: colors.primary,
    },
    closeBtnText: {
      ...typography.captionSm,
      color: colors.text,
    },
  };
};

const BottomSheetModal = ({ visible, onClose, title, subtitle, children }) => {
  const styles = useThemedStyles(createStyles);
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
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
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
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: MODAL_START_OFFSET,
        duration: 220,
        useNativeDriver: true,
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
        <Pressable
          style={styles.dismiss}
          onPress={handleClose}
          accessibilityLabel="Close modal backdrop"
        />
        <Animated.View style={[styles.sheet, { transform: [{ translateY }] }]}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              {title ? (
                <Text style={styles.title} maxFontSizeMultiplier={1.3}>
                  {title}
                </Text>
              ) : null}
              {subtitle ? (
                <Text style={styles.subtitle} maxFontSizeMultiplier={1.3}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed && styles.closeBtnPressed,
              ]}
            >
              <Text style={styles.closeBtnText} maxFontSizeMultiplier={1.25}>
                Close
              </Text>
            </Pressable>
          </View>
          {children}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default BottomSheetModal;
