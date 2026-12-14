import { useEffect, useState } from "react";
import { View, Text, Pressable, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { onAuthStateChanged } from "firebase/auth";

import { useTheme, useThemedStyles } from "../../Theme";
import BottomSheetModal from "../../Common/Components/BottomSheetModal";
import InfoPopup from "../../Common/Components/InfoPopup";
import PrimaryButton from "../../Common/Components/PrimaryButton";
import ProfilePhotoActionsPopup from "./ProfilePhotoActionsPopup";
import { auth } from "../../Config/FirebaseConfig";
import { signOutUser } from "../../Config/authService";
import {
  clearProfilePhoto,
  isProfilePhotoHidden,
  loadProfilePhoto,
  savePickedProfilePhoto,
  saveRemoteProfilePhoto,
} from "../../Config/profilePhotoStorage";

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

const getInitials = (email) => {
  const localPart = (email || "").trim().split("@")[0];
  const letters = localPart.replace(/[^a-zA-Z]/g, "");
  if (!letters) return "U";
  const first = letters.charAt(0).toUpperCase();
  const second = letters.charAt(1) ? letters.charAt(1).toLowerCase() : "";
  return `${first}${second}`;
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
      fontSize: 9,
      lineHeight: 11,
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
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      padding: spacing.lg,
      paddingTop: spacing.lg + 4,
      borderRadius: 16,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    avatarPressed: {
      opacity: 0.8,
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
      borderRadius: 16,
      backgroundColor: colors.surfaceSoft,
      gap: spacing.md,
    },
    appearanceTitle: {
      ...typography.cardTitle,
      color: colors.text,
    },
    actionButtonRounded: {
      borderRadius: 16,
    },
    segmentTrack: {
      flexDirection: "row",
      gap: spacing.sm,
    },
    segmentItem: {
      flex: 1,
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingHorizontal: spacing.sm,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    segmentItemActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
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
  };
};

const FloatingTabBar = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();
  const { colors, isDark, preference, setPreference } = useTheme();
  const styles = useThemedStyles(createStyles);

  const activeIconColor = isDark ? colors.primary : colors.primaryPressed;
  const inactiveIconColor = isDark ? "rgba(255, 255, 255, 0.78)" : "#2B2B2B";

  const [accountOpen, setAccountOpen] = useState(false);
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [user, setUser] = useState(() => auth.currentUser);
  const [photoError, setPhotoError] = useState(false);
  const [localPhotoUri, setLocalPhotoUri] = useState(null);
  const [photoSuppressed, setPhotoSuppressed] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setPhotoError(false);
    });
    return unsubscribe;
  }, []);

  const userUid = user?.uid || null;
  const remotePhotoUrl = user?.photoURL || null;

  useEffect(() => {
    let mounted = true;
    setLocalPhotoUri(null);
    setPhotoSuppressed(false);

    if (!userUid) {
      return () => {
        mounted = false;
      };
    }

    (async () => {
      const hidden = await isProfilePhotoHidden(userUid);
      if (!mounted) return;
      if (hidden) {
        setPhotoSuppressed(true);
        return;
      }

      const stored = await loadProfilePhoto(userUid);
      if (!mounted) return;
      if (stored) {
        setLocalPhotoUri(stored);
        return;
      }
      if (remotePhotoUrl) {
        const seeded = await saveRemoteProfilePhoto(userUid, remotePhotoUrl);
        if (mounted && seeded) setLocalPhotoUri(seeded);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [userUid, remotePhotoUrl]);

  const displayEmail = user?.email || "Not signed in";
  const initials = getInitials(user?.email);
  const photoUri =
    localPhotoUri || (!photoSuppressed && !photoError ? remotePhotoUrl : null);

  const handlePickProfilePhoto = async () => {
    if (photoBusy || !userUid) return;

    try {
      if (Platform.OS !== "web") {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          setFeedback({
            title: "Photo Access Needed",
            message:
              "Allow photo access in your device settings to change your profile photo.",
          });
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        exif: false,
      });

      if (result.canceled || !result.assets?.length) return;

      setPhotoBusy(true);
      const saved = await savePickedProfilePhoto(userUid, result.assets[0].uri);
      if (!saved) {
        setFeedback({
          title: "Photo Not Saved",
          message: "We couldn't save that photo. Please try a different image.",
        });
        return;
      }

      setLocalPhotoUri(saved);
      setPhotoError(false);
      setPhotoSuppressed(false);
      setFeedback({
        title: "Profile Photo Updated",
        message: "Your new profile photo has been saved.",
      });
    } catch (err) {
      if (__DEV__) {
        console.warn("[Account] profile photo pick failed:", err?.message);
      }
      setFeedback({
        title: "Photo Update Failed",
        message:
          "Something went wrong while updating your photo. Please try again.",
      });
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleAvatarPress = () => {
    setAccountOpen(false);
    setPhotoMenuOpen(true);
  };

  const handleRemoveProfilePhoto = async () => {
    if (!userUid) return;

    const removed = await clearProfilePhoto(userUid);
    if (!removed) {
      setFeedback({
        title: "Photo Not Removed",
        message: "We couldn't remove your profile photo. Please try again.",
      });
      return;
    }

    setLocalPhotoUri(null);
    setPhotoError(false);
    setPhotoSuppressed(true);
    setFeedback({
      title: "Profile Photo Removed",
      message: "Your email naming initials will be shown until you add a new profile photo.",
    });
  };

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
                  {photoUri ? (
                    <Image
                      source={{ uri: photoUri }}
                      style={styles.avatarImage}
                      contentFit="cover"
                      transition={150}
                      onError={() => setPhotoError(true)}
                    />
                  ) : (
                    <Text
                      style={[
                        styles.avatarInitial,
                        accountOpen && styles.avatarInitialActive,
                      ]}
                    >
                      {initials}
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
        subtitle="Account settings and theme"
        headerAlign="center"
        closeIcon="close"
      >
        <ScrollView
          contentContainerStyle={styles.sheetBody}
          showsVerticalScrollIndicator={false}
          bounces={false}
          nestedScrollEnabled
        >
          <View style={styles.profileCard}>
            <Pressable
              onPress={handleAvatarPress}
              accessibilityRole="button"
              accessibilityLabel="Profile photo options"
              style={({ pressed }) => [
                styles.sheetAvatar,
                pressed && styles.avatarPressed,
              ]}
            >
              {photoUri ? (
                <Image
                  source={{ uri: photoUri }}
                  style={styles.avatarImage}
                  contentFit="cover"
                  transition={150}
                  onError={() => setPhotoError(true)}
                />
              ) : (
                <Text style={styles.sheetAvatarText}>{initials}</Text>
              )}
            </Pressable>
            <View style={styles.profileInfo}>
              <Text style={styles.profileCaption}>SIGNED IN AS</Text>
              <Text style={styles.profileEmail} numberOfLines={1}>
                {displayEmail}
              </Text>
            </View>
          </View>

          <PrimaryButton
            title="Update Home Appliances"
            onPress={handleOpenHomeAppliances}
            iconName="home-outline"
            variant="outline"
            style={styles.actionButtonRounded}
          />

          <PrimaryButton
            title="Tariff Rates"
            onPress={handleOpenTariffRates}
            iconName="pricetags-outline"
            variant="outline"
            style={styles.actionButtonRounded}
          />

          {/* Appearance switcher */}
          <View style={styles.appearanceCard}>
            <Text style={styles.appearanceTitle}>Appearance</Text>

            <View style={styles.segmentTrack} accessibilityRole="radiogroup">
              {APPEARANCE_OPTIONS.map((opt) => {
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
            title="Log Out"
            onPress={handleLogout}
            iconName="log-out-outline"
            variant="danger"
            style={styles.actionButtonRounded}
          />
        </ScrollView>
      </BottomSheetModal>

      <ProfilePhotoActionsPopup
        visible={photoMenuOpen}
        onClose={() => setPhotoMenuOpen(false)}
        onAddNew={handlePickProfilePhoto}
        onRemove={handleRemoveProfilePhoto}
      />

      <InfoPopup
        visible={feedback !== null}
        title={feedback?.title}
        message={feedback?.message || ""}
        buttonTitle="Got it"
        onClose={() => setFeedback(null)}
      />
    </>
  );
};

export default FloatingTabBar;
