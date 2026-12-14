import {
  View,
  Text,
  Image,
  Pressable,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import InfoBanner from "../Auth/Components/InfoBanner";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ErrorPopup from "../Common/Components/ErrorPopup";
import useHeroDimensions from "../Common/Hooks/useHeroDimensions";

import { APPLIANCE_FIELDS } from "./Data/applianceFields";
import ApplianceDropdownField from "./Components/ApplianceDropdownField";
import useModelInputsScreen from "./Hooks/useModelInputsScreen";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");
const NOT_FOUND_LIGHT = require("../SmartRecommendationScreen/assets/NotFound.png");
const NOT_FOUND_DARK = require("../SmartRecommendationScreen/assets/NotFound-dark.png");

const mapResponseToSelections = (data) => {
  if (!data || typeof data !== "object") return {};
  const mapped = {};
  for (const field of APPLIANCE_FIELDS) {
    const raw = data[field.key];
    if (raw === undefined || raw === null) continue;
    const match = field.options.find((opt) => {
      if (opt.value === raw) return true;
      if (typeof opt.value === "number" && typeof raw === "number") {
        return Number(opt.value) === Number(raw);
      }
      return String(opt.value) === String(raw);
    });
    if (match) {
      mapped[field.key] = match;
    }
  }
  return mapped;
};

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 120,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginTop: 0,
      marginBottom: 0,
    },
    contentWrap: {
      width: "100%",
    },
    formCard: {
      width: "100%",
      backgroundColor: colors.surface,
      borderRadius: 0,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    headerWrap: {
      alignItems: "center",
      marginBottom: spacing.lg,
      gap: spacing.xs,
    },
    sectionTitle: {
      ...typography.headingMd,
      color: colors.text,
      textAlign: "center",
    },
    progressPill: {
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1,
      borderColor: colors.border,
    },
    progressText: {
      ...typography.captionXs,
      color: colors.primary,
    },
    sectionSubtitle: {
      ...typography.bodySm,
      color: colors.textMuted,
      textAlign: "center",
    },
    buttonWrap: {
      paddingHorizontal: spacing.lg,
    },
    submitButton: {
      marginTop: spacing.lg,
      borderRadius: 16,
    },
    centerState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xxl,
      paddingBottom: 120,
    },
    notFoundImage: {
      width: 220,
      height: 180,
      marginBottom: spacing.lg,
    },
    notFoundMessage: {
      ...typography.bodyMd,
      color: colors.textMuted,
      textAlign: "center",
      maxWidth: 300,
      marginBottom: spacing.lg,
    },
    smallAddButton: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.sm + 2,
      minHeight: 44,
      alignItems: "center",
      justifyContent: "center",
    },
    smallAddButtonPressed: {
      opacity: 0.85,
    },
    smallAddButtonText: {
      ...typography.buttonSm,
      color: colors.onPrimary,
    },
  };
};

const ModelInputsScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { windowWidth, heroHeight } = useHeroDimensions();

  const {
    isFetchingExisting,
    isNotFound,
    selections,
    banner,
    setBanner,
    isLoading,
    errorPopup,
    closeErrorPopup,
    completedCount,
    totalFields,
    allCompleted,
    submitLabel,
    handleSelect,
    handleStartAddFromNotFound,
    handleSubmit,
  } = useModelInputsScreen({ navigation, route });

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      {isFetchingExisting ? (
        <View style={styles.safe}>
          <AppTopBar />
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        </View>
      ) : isNotFound ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <AppTopBar />
          <View style={styles.centerState}>
            <Image
              source={isDark ? NOT_FOUND_DARK : NOT_FOUND_LIGHT}
              style={styles.notFoundImage}
              resizeMode="contain"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.notFoundMessage} maxFontSizeMultiplier={1.35}>
              Please enter your Home Appliances Details first.
            </Text>
            <Pressable
              onPress={handleStartAddFromNotFound}
              accessibilityRole="button"
              accessibilityLabel="Add Home Appliances"
              style={({ pressed }) => [
                styles.smallAddButton,
                pressed && styles.smallAddButtonPressed,
              ]}
            >
              <Text
                style={styles.smallAddButtonText}
                maxFontSizeMultiplier={1.25}
              >
                Add Home Appliances
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Portion 1: App Top Bar */}
          <AppTopBar />

          {/* Portion 2: Theme-Aware 16:9 Top Image */}
          <View style={styles.topHeroWrap}>
            <Image
              source={isDark ? TOP_IMAGE_DARK : TOP_IMAGE_LIGHT}
              style={{ width: windowWidth, height: heroHeight }}
              resizeMode="cover"
              accessibilityLabel="Home appliances illustration"
            />
          </View>

          <View style={styles.contentWrap}>
            {/* Portion 3: Home Appliances Details Input Section */}
            <View style={styles.formCard}>
              <View style={styles.headerWrap}>
                <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>
                  Home Appliances Details
                </Text>
                <Text
                  style={styles.sectionSubtitle}
                  maxFontSizeMultiplier={1.35}
                >
                  Select all household and appliance details below.
                </Text>
                <View style={styles.progressPill}>
                  <Text
                    style={styles.progressText}
                    maxFontSizeMultiplier={1.25}
                  >
                    {completedCount}/{totalFields}
                  </Text>
                </View>
              </View>

              <InfoBanner
                type={banner.type}
                message={banner.message}
                onHide={() => setBanner({ type: null, message: "" })}
              />

              {APPLIANCE_FIELDS.map((field) => (
                <ApplianceDropdownField
                  key={field.key}
                  field={field}
                  selectedOption={selections[field.key] || null}
                  onSelect={handleSelect}
                />
              ))}
            </View>

            {/* Portion 4: Add / Update Home Appliances Button */}
            <View style={styles.buttonWrap}>
              <PrimaryButton
                title={submitLabel}
                onPress={handleSubmit}
                loading={isLoading}
                disabled={!allCompleted}
                style={styles.submitButton}
              />
            </View>
          </View>
        </ScrollView>
      )}

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={closeErrorPopup}
      />
    </SafeAreaView>
  );
};

export default ModelInputsScreen;
