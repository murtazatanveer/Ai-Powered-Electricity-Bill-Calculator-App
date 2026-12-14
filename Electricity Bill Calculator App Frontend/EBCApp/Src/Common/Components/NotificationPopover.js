import { useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Animated,
  AccessibilityInfo,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ModalBackdrop from "./ModalBackdrop";
import { useTheme, useThemedStyles } from "../../Theme";

const MAX_LIST_HEIGHT = 300;
const INITIAL_SCALE = 0.88;

const getNotificationIcon = (text) => {
  const lower = String(text || "").toLowerCase();
  if (lower.includes("exceed") || lower.includes("move from")) {
    return { name: "warning-outline", tone: "warning" };
  }
  if (lower.includes("reduce") || lower.includes("keeping your daily")) {
    return { name: "bulb-outline", tone: "primary" };
  }
  if (lower.includes("meter reading")) {
    return { name: "calendar-outline", tone: "primary" };
  }
  if (lower.includes("faster")) {
    return { name: "trending-up-outline", tone: "warning" };
  }
  if (lower.includes("slower")) {
    return { name: "trending-down-outline", tone: "primary" };
  }
  return { name: "notifications-outline", tone: "primary" };
};

const createStyles = (theme) => {
  const { colors, spacing, typography, fonts } = theme;
  return {
    overlay: {
      flex: 1,
    },
    backdrop: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
    popover: {
      position: "absolute",
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    header: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      alignItems: "center",
    },
    headerTitle: {
      fontFamily: fonts.bold,
      fontSize: 16,
      lineHeight: 22,
      color: colors.text,
      textAlign: "center",
    },
    list: {
      maxHeight: MAX_LIST_HEIGHT,
    },
    listContent: {
      paddingHorizontal: spacing.md,
      paddingTop: spacing.xs,
      paddingBottom: spacing.md,
      gap: spacing.sm,
    },
    card: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.md,
      backgroundColor: colors.surfaceSoft,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    iconBadge: {
      width: 34,
      height: 34,
      borderRadius: 17,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 1,
    },
    itemText: {
      flex: 1,
      ...typography.bodySm,
      fontSize: 13.5,
      lineHeight: 20,
      color: colors.text,
    },
    stateWrap: {
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
      gap: spacing.sm,
    },
    stateText: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
    },
  };
};

const NotificationPopover = ({
  visible,
  anchorTop = 64,
  loading = false,
  notifications = [],
  errorMessage = "",
  onClose,
}) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();

  const popoverWidth = Math.min(windowWidth - theme.spacing.lg * 2, 320);

  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      progress.setValue(0);
      return;
    }

    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!active) return;
        if (reduceMotion) {
          progress.setValue(1);
          return;
        }
        progress.setValue(0);
        Animated.timing(progress, {
          toValue: 1,
          duration: 180,
          useNativeDriver: Platform.OS !== "web",
        }).start();
      })
      .catch(() => {
        if (active) progress.setValue(1);
      });

    return () => {
      active = false;
    };
  }, [visible, progress]);

  if (!visible) return null;

  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [INITIAL_SCALE, 1],
  });
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [(popoverWidth * (1 - INITIAL_SCALE)) / 2, 0],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 0],
  });

  const hasItems = Array.isArray(notifications) && notifications.length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay} pointerEvents="box-none">
        <ModalBackdrop />
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close notifications"
        />

        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.popover,
            {
              top: anchorTop,
              right: theme.spacing.lg,
              width: popoverWidth,
              opacity: progress,
              transform: [{ translateX }, { translateY }, { scale }],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle} maxFontSizeMultiplier={1.25}>
              Notifications
            </Text>
          </View>

          {loading ? (
            <View style={styles.stateWrap}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : errorMessage ? (
            <View style={styles.stateWrap}>
              <Text style={styles.stateText} maxFontSizeMultiplier={1.3}>
                {errorMessage}
              </Text>
            </View>
          ) : !hasItems ? (
            <View style={styles.stateWrap}>
              <Text style={styles.stateText} maxFontSizeMultiplier={1.3}>
                No notifications right now.
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.list}
              contentContainerStyle={styles.listContent}
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              {notifications.map((item, idx) => {
                const iconMeta = getNotificationIcon(item);
                const iconColor =
                  iconMeta.tone === "warning" ? colors.warning : colors.primary;

                return (
                  <View
                    key={`${idx}-${String(item).slice(0, 24)}`}
                    style={styles.card}
                  >
                    <View style={styles.iconBadge}>
                      <Ionicons
                        name={iconMeta.name}
                        size={17}
                        color={iconColor}
                      />
                    </View>
                    <Text style={styles.itemText} maxFontSizeMultiplier={1.3}>
                      {item}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

export default NotificationPopover;
