import {
  View,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import AppTopBar from "../Common/Components/AppTopBar";
import PrimaryButton from "../Common/Components/PrimaryButton";
import ErrorPopup from "../Common/Components/ErrorPopup";
import MissingReadingsCard from "./Components/MissingReadingsCard";
import MeterReadingsCard from "./Components/MeterReadingsCard";
import usePastMonthlyCyclesScreen from "./Hooks/usePastMonthlyCyclesScreen";

const TOP_IMAGE_LIGHT = require("./assets/Top-Image.png");
const TOP_IMAGE_DARK = require("./assets/Top-Image-dark.png");

const createStyles = (theme) => {
  const { colors, spacing } = theme;
  return {
    safe: {
      flex: 1,
      backgroundColor: colors.canvas,
    },
    flex: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: spacing.xxl,
    },
    topHeroWrap: {
      width: "100%",
      backgroundColor: colors.canvas,
      marginBottom: spacing.md,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 460,
      alignSelf: "center",
      paddingHorizontal: spacing.lg,
    },
    cardsWrap: {
      gap: spacing.md,
    },
    submitButton: {
      marginTop: spacing.lg,
      borderRadius: 16,
    },
  };
};

const hasText = (value) => typeof value === "string" && value.trim() !== "";

const PastMonthlyCyclesScreen = ({ navigation, route }) => {
  const { theme, colors, isDark } = useTheme();
  const styles = useThemedStyles(createStyles);
  const { width: windowWidth } = useWindowDimensions();
  const heroHeight = Math.round(windowWidth * (9 / 16));

  const {
    requiredMonths,
    notice,
    readings,
    billImage,
    fieldErrors,
    imageError,
    banner,
    isLoading,
    errorPopup,
    hasManualInput,
    hasImage,
    handleChangeReading,
    handlePickImage,
    handleRemoveImage,
    handleSubmit,
    hideBanner,
    closeErrorPopup,
  } = usePastMonthlyCyclesScreen({ navigation, route });

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom", "left", "right"]}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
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
            <View style={styles.cardsWrap}>
              <MissingReadingsCard notice={notice} />

              <MeterReadingsCard
                hint="Enter the number shown on your meter at the end of each month, not the units used that month."
                requiredMonths={requiredMonths}
                readings={readings}
                fieldErrors={fieldErrors}
                hasImage={hasImage}
                hasManualInput={hasManualInput}
                isLoading={isLoading}
                onChangeReading={handleChangeReading}
                billImage={billImage}
                imageError={imageError}
                onPickImage={handlePickImage}
                onRemoveImage={handleRemoveImage}
                banner={banner}
                onHideBanner={hideBanner}
              />
            </View>

            <PrimaryButton
              title="Submit Monthly Readings"
              onPress={handleSubmit}
              loading={isLoading}
              style={styles.submitButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={closeErrorPopup}
      />
    </SafeAreaView>
  );
};

export default PastMonthlyCyclesScreen;
