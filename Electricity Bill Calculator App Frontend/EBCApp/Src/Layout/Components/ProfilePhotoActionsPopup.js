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
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";

const createStyles = (theme) => {
  const { colors, isDark, spacing, typography } = theme;
  return {
    backdrop: {
      flex: 1,
      backgroundColor: isDark
        ? "rgba(0, 0, 0, 0.55)"
        : "rgba(15, 23, 42, 0.28)",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
    },
    card: {
      width: "100%",
      maxWidth: 380,
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: spacing.xl,
      ...Platform.select({
        ios: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: isDark ? 0.45 : 0.16,
          shadowRadius: 24,
        },
        android: {
          elevation: 12,
        },
        default: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 12 },
          shadowOpacity: isDark ? 0.45 : 0.16,
          shadowRadius: 24,
        },
      }),
    },
    title: {
      ...typography.headingMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    message: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    options: {
      gap: spacing.sm,
      marginTop: spacing.lg,
    },
    optionCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.surface,
    },
    optionCardPressed: {
      backgroundColor: colors.primarySoft,
    },
    optionIcon: {
      width: 24,
      alignItems: "center",
      justifyContent: "center",
    },
    optionText: {
      flex: 1,
      minWidth: 0,
    },
    optionTitle: {
      ...typography.bodyStrong,
      color: colors.text,
    },
    optionHint: {
      ...typography.captionSm,
      color: colors.textMuted,
      marginTop: 2,
    },
  };
};

const ProfilePhotoActionsPopup = ({
  visible,
  onClose,
  onAddNew,
  onRemove,
}) => {
  const { colors, isDark } = useTheme();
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
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleValue, {
          toValue: 1,
          useNativeDriver: true,
          damping: 18,
          stiffness: 200,
          mass: 0.8,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, scaleValue, cardOpacity]);

  const animateClose = (afterClose) => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 0.94,
        duration: 160,
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 0,
        duration: 160,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose?.();
      if (afterClose) {
        setTimeout(afterClose, 60);
      }
    });
  };

  const handleClose = () => animateClose();

  const handleAddNew = () => {
    if (Platform.OS === "web") {
      // Browsers only open the file dialog during the original user gesture.
      onClose?.();
      onAddNew?.();
      return;
    }
    animateClose(onAddNew);
  };

  const handleRemove = () => animateClose(onRemove);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <BlurView
          intensity={isDark ? 45 : 35}
          tint={isDark ? "dark" : "light"}
          experimentalBlurMethod="dimezisBlurView"
          style={StyleSheet.absoluteFillObject}
        />

        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={handleClose}
          accessibilityLabel="Close profile photo options"
        />

        <Animated.View
          style={[
            styles.card,
            { opacity: cardOpacity, transform: [{ scale: scaleValue }] },
          ]}
        >
          <Text style={styles.title} maxFontSizeMultiplier={1.3}>
            Profile Photo
          </Text>
          <Text style={styles.message} maxFontSizeMultiplier={1.35}>
            Choose an action for your profile photo.
          </Text>

          <View style={styles.options}>
            <Pressable
              onPress={handleAddNew}
              accessibilityRole="button"
              accessibilityLabel="Add new profile photo"
              style={({ pressed }) => [
                styles.optionCard,
                pressed && styles.optionCardPressed,
              ]}
            >
              <View style={styles.optionIcon}>
                <Ionicons
                  name="add-circle-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.optionTitle} maxFontSizeMultiplier={1.25}>
                  Add New Profile
                </Text>
                <Text style={styles.optionHint} maxFontSizeMultiplier={1.25}>
                  Pick a photo from your device
                </Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleRemove}
              accessibilityRole="button"
              accessibilityLabel="Remove existing profile photo"
              style={({ pressed }) => [
                styles.optionCard,
                pressed && styles.optionCardPressed,
              ]}
            >
              <View style={styles.optionIcon}>
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.optionTitle} maxFontSizeMultiplier={1.25}>
                  Remove Existing Profile
                </Text>
                <Text style={styles.optionHint} maxFontSizeMultiplier={1.25}>
                  Show your initials instead
                </Text>
              </View>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

export default ProfilePhotoActionsPopup;
