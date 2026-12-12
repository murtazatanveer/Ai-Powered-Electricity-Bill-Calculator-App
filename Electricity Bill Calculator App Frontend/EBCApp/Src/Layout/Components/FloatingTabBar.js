import { useEffect, useState } from "react";
import { View, Text, Pressable, Image, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { onAuthStateChanged } from "firebase/auth";

import { useTheme, useThemedStyles } from "../../Theme";
import BottomSheetModal from "../../Common/Components/BottomSheetModal";
import CornerSquare from "../../Common/Components/CornerSquare";
import PrimaryButton from "../../Common/Components/PrimaryButton";
import { auth } from "../../Config/FirebaseConfig";
import { signOutUser } from "../../Config/authService";

const TAB_META = {
  DashboardScreen: {
    label: "Home",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  ReadingsScreen: {
    label: "Readings",
    activeIcon: "document-text",
    inactiveIcon: "document-text-outline",
  },
  SmartRecommendationScreen: {
    label: "Insights",
    activeIcon: "bulb",
    inactiveIcon: "bulb-outline",
  },
  BillPredictionScreen: {
    label: "Prediction",
    activeIcon: "analytics",
    inactiveIcon: "analytics-outline",
  },
};

const APPEARANCE_OPTIONS = [
  { key: "system", label: "System", icon: "phone-portrait-outline" },
  { key: "light", label: "Light", icon: "sunny-outline" },
  { key: "dark", label: "Dark", icon: "moon-outline" },
];

const createStyles = (theme) => {
  const { colors, isDark, spacing, radius, typography } = theme;
  return {
    outerWrap: {
      position: "absolute",
      left: spacing.lg,
      right: spacing.lg,
      alignItems: "center",
    },
    capsuleShadow: {
      width: "100%",
      maxWidth: 460,
      borderRadius: radius.full,
      ...Platform.select({
        ios: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: isDark ? 0.42 : 0.14,
          shadowRadius: 20,
        },
        android: {
          elevation: 10,
        },
        default: {
          shadowColor: "#000000",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: isDark ? 0.35 : 0.12,
          shadowRadius: 18,
        },
      }),
    },
    capsuleBlur: {
      width: "100%",
      borderRadius: radius.full,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: isDark
        ? "rgba(255, 255, 255, 0.16)"
        : "rgba(0, 0, 0, 0.08)",
    },
    capsule: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      backgroundColor: isDark
        ? "rgba(18, 18, 18, 0.68)"
        : "rgba(255, 255, 255, 0.72)",
      paddingVertical: 6,
      paddingHorizontal: 8,
    },
    tabItem: {
      flex: 1,
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 6,
      paddingHorizontal: 4,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: "transparent",
      gap: 2,
    },
    tabItemActive: {
      backgroundColor: isDark
        ? "rgba(255, 255, 255, 0.14)"
        : "rgba(255, 255, 255, 0.88)",
      borderColor: isDark
        ? "rgba(255, 255, 255, 0.24)"
        : "rgba(118, 185, 0, 0.35)",
    },
    tabItemPressed: {
      backgroundColor: isDark
        ? "rgba(255, 255, 255, 0.08)"
        : "rgba(0, 0, 0, 0.05)",
    },
    tabLabel: {
      ...typography.captionXs,
      fontSize: 10,
      lineHeight: 12,
      color: isDark ? "rgba(255, 255, 255, 0.78)" : "#2B2B2B",
    },
    tabLabelActive: {
      color: isDark ? colors.primary : colors.primaryPressed,
    },
    avatarCircle: {
      width: 22,
      height: 22,
      borderRadius: radius.full,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.5,
      borderColor: isDark
        ? "rgba(255, 255, 255, 0.78)"
        : "rgba(0, 0, 0, 0.18)",
      overflow: "hidden",
    },
    avatarCircleActive: {
      borderColor: isDark ? colors.primary : colors.primaryPressed,
    },
    avatarImage: {
      width: "100%",
      height: "100%",
    },
    avatarInitial: {
      ...typography.captionXs,
      fontSize: 11,
      color: colors.onPrimary,
    },
    avatarInitialActive: {
      color: colors.onPrimary,
    },

    // ---------- Account bottom sheet ----------
    sheetBody: {
      paddingBottom: spacing.sm,
      gap: spacing.lg,
    },
    profileCard: {
      position: "relative",
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      padding: spacing.lg,
      paddingTop: spacing.lg + 4,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    sheetAvatar: {
      width: 44,
      height: 44,
      borderRadius: radius.full,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    sheetAvatarText: {
      ...typography.headingSm,
      color: colors.onPrimary,
    },
    profileInfo: {
      flex: 1,
      minWidth: 0,
    },
    profileCaption: {
      ...typography.utilityXs,
      color: colors.textMuted,
      marginBottom: 2,
    },
    profileEmail: {
      ...typography.bodyStrong,
      color: colors.text,
    },

    // ---------- Appearance switcher ----------
    appearanceCard: {
      padding: spacing.lg,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      gap: spacing.md,
    },
    appearanceHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: spacing.sm,
    },
    appearanceTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    appearanceIconBox: {
      width: 28,
      height: 28,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceDark,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.borderOnDark,
    },
    appearanceTitle: {
      ...typography.cardTitle,
      color: colors.text,
    },
    appearanceBadge: {
      paddingVertical: 3,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.sm,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    appearanceBadgeText: {
      ...typography.utilityXs,
      color: colors.textMuted,
    },
    segmentTrack: {
      flexDirection: "row",
      borderRadius: radius.sm,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      overflow: "hidden",
    },
    segmentItem: {
      flex: 1,
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingHorizontal: spacing.sm,
      borderRightWidth: 1,
      borderRightColor: colors.border,
    },
    segmentItemLast: {
      borderRightWidth: 0,
    },
    segmentItemActive: {
      backgroundColor: colors.primary,
    },
    segmentItemPressed: {
      backgroundColor: colors.primarySoft,
    },
    segmentLabel: {
      ...typography.buttonSm,
      color: colors.textMuted,
    },
    segmentLabelActive: {
      color: colors.onPrimary,
    },

    // ---------- Footer fine-print ----------
    footerRule: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: spacing.sm,
      alignItems: "center",
    },
    footerText: {
      ...typography.utilityXs,
      color: colors.textMuted,
    },
  };
};

const FloatingTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, mode, preference, setPreference } = useTheme();
  const styles = useThemedStyles(createStyles);

  const activeIconColor = isDark ? colors.primary : colors.primaryPressed;
  const inactiveIconColor = isDark ? "rgba(255, 255, 255, 0.78)" : "#2B2B2B";

  const [accountOpen, setAccountOpen] = useState(false);
  const [user, setUser] = useState(() => auth.currentUser);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setPhotoError(false);
    });
    return unsubscribe;
  }, []);

  const displayEmail = user?.email || "Not signed in";
  const initial = (user?.email?.trim().charAt(0) || "U").toUpperCase();
  const photoUrl = !photoError && user?.photoURL ? user.photoURL : null;

  const activeModeBadge =
    preference === "system"
      ? `SYSTEM · ${mode.toUpperCase()}`
      : mode.toUpperCase();

  const handleOpenHomeAppliances = () => {
    setAccountOpen(false);
    navigation?.navigate?.("ModelInputsScreen", {
      mode: "update",
      returnTo: null,
      triggerAt: Date.now(),
    });
  };

  const handleOpenTariffRates = () => {
    setAccountOpen(false);
    navigation?.navigate?.("TariffRatesScreen");
  };

  const handleLogout = async () => {
    setAccountOpen(false);
    try {
      await signOutUser();
    } catch {
      // Non-fatal — still transition to LoginScreen
    }

    const parentNav = navigation.getParent?.() || navigation;
    if (parentNav?.reset) {
      parentNav.reset({ index: 0, routes: [{ name: "WelcomeScreen" }] });
    } else {
      parentNav?.replace?.("WelcomeScreen");
    }
  };

  const bottomOffset = Math.max(insets.bottom, 10) + 8;

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[styles.outerWrap, { bottom: bottomOffset }]}
      >
        <View style={styles.capsuleShadow}>
          <BlurView
            intensity={isDark ? 55 : 65}
            tint={isDark ? "dark" : "light"}
            experimentalBlurMethod="dimezisBlurView"
            style={styles.capsuleBlur}
          >
            <View style={styles.capsule} accessibilityRole="tablist">
              {state.routes.map((route, index) => {
                const meta = TAB_META[route.name];
                if (!meta) return null;
                const isFocused = state.index === index;

                const onPress = () => {
                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });

                  if (!isFocused && !event.defaultPrevented) {
                    navigation.navigate(route.name, route.params);
                  }
                };

                const onLongPress = () => {
                  navigation.emit({
                    type: "tabLongPress",
                    target: route.key,
                  });
                };

                return (
                  <Pressable
                    key={route.key}
                    onPress={onPress}
                    onLongPress={onLongPress}
                    accessibilityRole="tab"
                    accessibilityLabel={meta.label}
                    accessibilityState={{ selected: isFocused }}
                    style={({ pressed }) => [
                      styles.tabItem,
                      isFocused && styles.tabItemActive,
                      pressed && !isFocused && styles.tabItemPressed,
                    ]}
                  >
                    <Ionicons
                      name={isFocused ? meta.activeIcon : meta.inactiveIcon}
                      size={20}
                      color={isFocused ? activeIconColor : inactiveIconColor}
                    />
                    <Text
                      style={[
                        styles.tabLabel,
                        isFocused && styles.tabLabelActive,
                      ]}
                      numberOfLines={1}
                      maxFontSizeMultiplier={1.2}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}

              {/* 5th item: Account avatar opening Account, Appearance & Log Out sheet */}
              <Pressable
                onPress={() => setAccountOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Account, appearance, and log out"
                style={({ pressed }) => [
                  styles.tabItem,
                  accountOpen && styles.tabItemActive,
                  pressed && !accountOpen && styles.tabItemPressed,
                ]}
              >
                <View
                  style={[
                    styles.avatarCircle,
                    accountOpen && styles.avatarCircleActive,
                  ]}
                >
                  {photoUrl ? (
                    <Image
                      source={{ uri: photoUrl }}
                      style={styles.avatarImage}
                      resizeMode="cover"
                      onError={() => setPhotoError(true)}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.avatarInitial,
                        accountOpen && styles.avatarInitialActive,
                      ]}
                    >
                      {initial}
                    </Text>
                  )}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    accountOpen && styles.tabLabelActive,
                  ]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                >
                  Account
                </Text>
              </Pressable>
            </View>
          </BlurView>
        </View>
      </View>

      {/* Account, Appearance & Log Out Bottom Sheet */}
      <BottomSheetModal
        visible={accountOpen}
        onClose={() => setAccountOpen(false)}
        title="Account"
        subtitle="Manage session and display appearance"
      >
        <View style={styles.sheetBody}>
          <View style={styles.profileCard}>
            <CornerSquare size={10} position="top-left" />
            <View style={styles.sheetAvatar}>
              {photoUrl ? (
                <Image
                  source={{ uri: photoUrl }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onError={() => setPhotoError(true)}
                />
              ) : (
                <Text style={styles.sheetAvatarText}>{initial}</Text>
              )}
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileCaption}>SIGNED IN AS</Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {displayEmail}
              </Text>
            </View>
          </View>

          {/* Appearance switcher */}
          <View style={styles.appearanceCard}>
            <View style={styles.appearanceHeader}>
              <View style={styles.appearanceTitleRow}>
                <View style={styles.appearanceIconBox}>
                  <Ionicons
                    name="contrast-outline"
                    size={16}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.appearanceTitle}>Appearance</Text>
              </View>
              <View style={styles.appearanceBadge}>
                <Text style={styles.appearanceBadgeText}>
                  {activeModeBadge}
                </Text>
              </View>
            </View>

            <View style={styles.segmentTrack} accessibilityRole="radiogroup">
              {APPEARANCE_OPTIONS.map((opt, idx) => {
                const isActive = preference === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setPreference(opt.key)}
                    accessibilityRole="radio"
                    accessibilityLabel={`Appearance ${opt.label}`}
                    accessibilityState={{ checked: isActive }}
                    style={({ pressed }) => [
                      styles.segmentItem,
                      idx === APPEARANCE_OPTIONS.length - 1 &&
                        styles.segmentItemLast,
                      isActive && styles.segmentItemActive,
                      pressed && !isActive && styles.segmentItemPressed,
                    ]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={15}
                      color={isActive ? colors.onPrimary : colors.textMuted}
                    />
                    <Text
                      style={[
                        styles.segmentLabel,
                        isActive && styles.segmentLabelActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <PrimaryButton
            title="Update Home Appliances"
            onPress={handleOpenHomeAppliances}
            iconName="home-outline"
          />

          <PrimaryButton
            title="Tariff Rates"
            onPress={handleOpenTariffRates}
            iconName="pricetags-outline"
          />

          <PrimaryButton
            title="Log Out"
            onPress={handleLogout}
            iconName="log-out-outline"
            variant="danger"
          />

          <View style={styles.footerRule}>
            <Text style={styles.footerText}>
              EBCAPP · ELECTRICITY ANALYTICS
            </Text>
          </View>
        </View>
      </BottomSheetModal>
    </>
  );
};

export default FloatingTabBar;
