import { useCallback, useRef, useState } from "react";
import { View, Text, Image, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, useThemedStyles } from "../../Theme";
import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import NotificationPopover from "./NotificationPopover";

const APP_LOGO_LIGHT = require("../../../assets/splash-icon.png");
const APP_LOGO_DARK = require("../../../assets/splash-icon-dark.png");

const createStyles = (theme) => {
  const { colors, spacing, fonts } = theme;
  return {
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingHorizontal: spacing.lg,
      paddingVertical: 12,
      backgroundColor: colors.canvas,
    },
    logo: {
      width: 44,
      height: 44,
    },
    title: {
      flex: 1,
      fontFamily: fonts.brand,
      fontWeight: "700",
      fontSize: 18,
      lineHeight: 24,
      color: colors.text,
    },
    titleAccent: {
      color: colors.primary,
    },
    bellButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: spacing.xs,
    },
    bellButtonPressed: {
      opacity: 0.7,
    },
  };
};

const AppTopBar = ({ showBell = true }) => {
  const { isDark, colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const insets = useSafeAreaInsets();

  const bellRef = useRef(null);
  const requestIdRef = useRef(0);

  const [popoverVisible, setPopoverVisible] = useState(false);
  const [anchorTop, setAnchorTop] = useState(64);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const handleClose = useCallback(() => {
    setPopoverVisible(false);
  }, []);

  const fetchNotifications = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setErrorMessage("");

    try {
      const result = await apiClient.get(API_ENDPOINTS.RECOMMENDATION.GET);
      if (reqId !== requestIdRef.current) return;

      if (result.success) {
        const list = Array.isArray(result.data?.suggestions)
          ? result.data.suggestions.filter(
              (item) => typeof item === "string" && item.trim().length > 0,
            )
          : [];
        setNotifications(list);
      } else {
        setNotifications([]);
        setErrorMessage(
          getDisplayMessage(result, "Unable to load notifications right now."),
        );
      }
    } catch {
      if (reqId !== requestIdRef.current) return;
      setNotifications([]);
      setErrorMessage("Unable to load notifications right now.");
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const handleBellPress = useCallback(() => {
    if (popoverVisible) {
      setPopoverVisible(false);
      return;
    }

    if (bellRef.current?.measureInWindow) {
      bellRef.current.measureInWindow((_x, y, _w, h) => {
        if (typeof y === "number" && typeof h === "number" && y + h > 0) {
          const androidOffset = Platform.OS === "android" ? insets.top : 0;
          setAnchorTop(Math.round(y + h + androidOffset + 8));
        }
        setPopoverVisible(true);
      });
    } else {
      setPopoverVisible(true);
    }

    fetchNotifications();
  }, [popoverVisible, fetchNotifications, insets.top]);

  return (
    <View style={styles.topBar}>
      <Image
        source={isDark ? APP_LOGO_DARK : APP_LOGO_LIGHT}
        style={styles.logo}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
      <Text
        style={styles.title}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        maxFontSizeMultiplier={1.25}
      >
        Electricity Bill{" "}
        <Text style={styles.titleAccent}>CALCULATOR</Text>
      </Text>
      {showBell ? (
        <>
          <Pressable
            ref={bellRef}
            onPress={handleBellPress}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={({ pressed }) => [
              styles.bellButton,
              pressed && styles.bellButtonPressed,
            ]}
          >
            <Ionicons
              name="notifications-outline"
              size={20}
              color={colors.primary}
            />
          </Pressable>

          <NotificationPopover
            visible={popoverVisible}
            anchorTop={anchorTop}
            loading={loading}
            notifications={notifications}
            errorMessage={errorMessage}
            onClose={handleClose}
          />
        </>
      ) : null}
    </View>
  );
};

export default AppTopBar;
