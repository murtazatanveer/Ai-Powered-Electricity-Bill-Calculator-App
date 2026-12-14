import {
  View,
  Text,
  Image,
  ScrollView,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import InfoBanner from "../Auth/Components/InfoBanner";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ErrorPopup from "../Common/Components/ErrorPopup";
import EmptyState from "../Common/Components/EmptyState";

import DiscoSelector from "./Components/DiscoSelector";
import StatusSelector from "./Components/StatusSelector";
import PhaseSelector from "./Components/PhaseSelector";
import BillImagePicker from "./Components/BillImagePicker";
import DashboardSkeleton from "../Common/Components/DashboardSkeleton";
import useBillDataScreen from "./Hooks/useBillDataScreen";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");

const createStyles = (theme) => {
  const { colors, spacing } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: spacing.xxl,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
      marginBottom: spacing.md,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 460,
      alignSelf: "center",
      paddingHorizontal: spacing.lg,
    },
    formCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xl,
    },
    submitButton: {
      marginTop: spacing.lg,
      borderRadius: 16,
    },
    cycleExpiredWrap: {
      flex: 1,
      justifyContent: "center",
      paddingHorizontal: spacing.lg,
    },
    noticeCard: {
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 20,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    noticeText: {
      ...theme.typography.bodySm,
      color: colors.text,
      textAlign: "center",
    },
  };
};

const BillDataScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  // Opened by the global 403 handler when a year has passed: Continue must
  // send ?oneYearPassed=true. Normal flows omit it (server defaults to false).
  const {
    oneYearPassed,
    notice,
    selectedDisco,
    selectedStatus,
    selectedPhase,
    billImage,
    errors,
    banner,
    isLoading,
    isCheckingExistence,
    cycleExpiredMessage,
    errorPopup,
    handleSelectDisco,
    handleSelectStatus,
    handleSelectPhase,
    handlePickImage,
    handleRemoveImage,
    handleContinue,
    hideBanner,
    closeErrorPopup,
  } = useBillDataScreen({ navigation, route });

  if (isCheckingExistence) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <DashboardSkeleton />
      </SafeAreaView>
    );
  }

  if (cycleExpiredMessage) {
    return (
      <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
        <StatusBar
          barStyle={theme.bodyStatusBarStyle}
          backgroundColor={colors.canvas}
        />
        <AppTopBar showBell={false} />
        <View style={styles.cycleExpiredWrap}>
          <EmptyState
            title="Billing Cycle Expired"
            message={cycleExpiredMessage}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <AppTopBar showBell={false} />

        <View style={styles.topHeroWrap}>
          <Image
            source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
            style={{ width: windowWidth, height: heroHeight }}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        </View>

        <View style={styles.contentWrap}>
          {oneYearPassed && notice ? (
            <View style={styles.noticeCard}>
              <Text style={styles.noticeText} maxFontSizeMultiplier={1.35}>
                {notice}
              </Text>
            </View>
          ) : null}

          <View style={styles.formCard}>
            <InfoBanner
              type={banner.type}
              message={banner.message}
              onHide={hideBanner}
            />

            <DiscoSelector
              value={selectedDisco}
              onChange={handleSelectDisco}
              error={errors.disco}
            />

            <StatusSelector
              value={selectedStatus}
              onChange={handleSelectStatus}
              error={errors.status}
            />

            <PhaseSelector
              value={selectedPhase}
              onChange={handleSelectPhase}
              error={errors.phase}
            />

            <BillImagePicker
              image={billImage}
              onChange={handlePickImage}
              onRemove={handleRemoveImage}
              error={errors.image}
            />
          </View>

          <PrimaryButton
            title="Continue"
            onPress={handleContinue}
            loading={isLoading}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={closeErrorPopup}
      />
    </SafeAreaView>
  );
};

export default BillDataScreen;
