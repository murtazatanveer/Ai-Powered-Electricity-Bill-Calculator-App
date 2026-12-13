import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useTheme, useThemedStyles } from "../Theme";
import FormInput from "../Auth/Components/FormInput";
import InfoBanner from "../Auth/Components/InfoBanner";
import HeaderWithBack from "../Common/Components/HeaderWithBack";
import SectionCard from "../Common/Components/SectionCard";
import ErrorPopup from "../Common/Components/ErrorPopup";
import InfoPopup from "../Common/Components/InfoPopup";

import BillResultCard from "./Components/BillResultCard";
import MeterImageUpload from "./Components/MeterImageUpload";
import SlabBreakdownCard from "../Common/Components/SlabBreakdownCard";
import BillBreakdownCard from "../Common/Components/BillBreakdownCard";
import useBillCalculationScreen from "./Hooks/useBillCalculationScreen";

const createStyles = (theme) => {
  const { colors, spacing, radius, typography } = theme;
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
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    contentWrap: {
      width: "100%",
      maxWidth: 460,
      alignSelf: "center",
    },
    sectionCard: {
      borderRadius: 18,
    },
    unitsLocked: {
      opacity: 0.5,
    },
    submitButton: {
      marginTop: spacing.xs,
      minHeight: 48,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    submitButtonPressed: {
      opacity: 0.75,
    },
    submitButtonDisabled: {
      opacity: 0.6,
    },
    submitButtonText: {
      ...typography.buttonMd,
      color: colors.primary,
    },
    detailsLabelRow: {
      flexDirection: "row",
      alignItems: "center",
      marginTop: spacing.xs,
      marginBottom: spacing.sm,
    },
    detailsLabel: {
      ...typography.captionMd,
      color: colors.primary,
    },
    statusChangePanel: {
      backgroundColor: colors.surfaceSoft,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      gap: spacing.xs,
    },
    statusChangeRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 2,
    },
    statusChangeDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 2,
    },
    statusChangeLabel: {
      ...typography.bodySm,
      color: colors.textMuted,
    },
    statusChangeValue: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
    },
  };
};

const BillCalculationScreen = ({ navigation }) => {
  const { theme, colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const {
    units,
    fpa,
    qta,
    meterImage,
    setMeterImage,
    hasManualUnits,
    hasImage,
    errors,
    banner,
    setBanner,
    isLoading,
    bill,
    errorPopup,
    closeErrorPopup,
    statusPopup,
    closeStatusPopup,
    headerOpacity,
    formTranslateY,
    formOpacity,
    handleUnitsChange,
    handleFpaChange,
    handleQtaChange,
    handleCalculate,
    handleImagePick,
    handleImageReject,
    handleBack,
  } = useBillCalculationScreen({ navigation });

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle={theme.bodyStatusBarStyle}
        backgroundColor={colors.canvas}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentWrap}>
            <Animated.View style={{ opacity: headerOpacity }}>
              <HeaderWithBack
                title="Add Reading"
                subtitle="Enter meter units to calculate bill"
                onBack={handleBack}
                showCornerSquare={false}
                surfaceVariant="surface"
                rounded
              />
            </Animated.View>

            <Animated.View
              style={{
                opacity: formOpacity,
                transform: [{ translateY: formTranslateY }],
              }}
            >
              <SectionCard
                title="Meter Reading"
                showCornerSquare={false}
                style={styles.sectionCard}
              >
                <InfoBanner
                  type={banner.type}
                  message={banner.message}
                  onHide={() => setBanner({ type: null, message: "" })}
                />

                <View style={hasImage ? styles.unitsLocked : null}>
                  <FormInput
                    label="Units Consumed"
                    value={units}
                    onChangeText={handleUnitsChange}
                    placeholder="e.g. 450"
                    error={errors.units}
                    keyboardType="number-pad"
                    editable={!isLoading && !hasImage}
                  />
                </View>

                <MeterImageUpload
                  image={meterImage}
                  disabled={isLoading || hasManualUnits}
                  onPick={handleImagePick}
                  onRemove={() => setMeterImage(null)}
                  onReject={handleImageReject}
                />

                <FormInput
                  label="FPA (Rs/unit, optional)"
                  value={fpa}
                  onChangeText={handleFpaChange}
                  placeholder="Fuel Price Adjustment"
                  error={errors.fpa}
                  keyboardType="decimal-pad"
                  editable={!isLoading}
                />

                <FormInput
                  label="QTA (Rs/unit, optional)"
                  value={qta}
                  onChangeText={handleQtaChange}
                  placeholder="Quarterly Tariff Adjustment"
                  error={errors.qta}
                  keyboardType="decimal-pad"
                  editable={!isLoading}
                />

                <Pressable
                  onPress={handleCalculate}
                  disabled={isLoading}
                  accessibilityRole="button"
                  accessibilityLabel="Calculate Bill"
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && styles.submitButtonPressed,
                    isLoading && styles.submitButtonDisabled,
                  ]}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Text style={styles.submitButtonText}>Calculate Bill</Text>
                  )}
                </Pressable>
              </SectionCard>

              {bill ? (
                <>
                  <BillResultCard bill={bill} />

                  <View style={styles.detailsLabelRow}>
                    <Text style={styles.detailsLabel}>BILL DETAILS</Text>
                  </View>

                  <SectionCard
                    title="Slab-wise Energy Cost"
                    showCornerSquare={false}
                    style={styles.sectionCard}
                  >
                    <SlabBreakdownCard
                      slabs={bill.slabWiseEnergyCost}
                      rounded
                    />
                  </SectionCard>

                  <SectionCard
                    title="Bill Breakdown"
                    showCornerSquare={false}
                    style={styles.sectionCard}
                  >
                    <BillBreakdownCard
                      breakdown={bill.billBreakDown}
                      rounded
                      surfaceVariant="surface"
                    />
                  </SectionCard>
                </>
              ) : null}
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ErrorPopup
        visible={errorPopup.visible}
        title={errorPopup.title}
        message={errorPopup.message}
        onClose={closeErrorPopup}
      />

      <InfoPopup
        visible={statusPopup.visible}
        title={statusPopup.title}
        message={statusPopup.message}
        buttonTitle="Got it"
        onClose={closeStatusPopup}
      >
        {statusPopup.visible ? (
          <View style={styles.statusChangePanel}>
            <View style={styles.statusChangeRow}>
              <Text style={styles.statusChangeLabel}>Previous</Text>
              <Text style={styles.statusChangeValue}>{statusPopup.from}</Text>
            </View>

            <View style={styles.statusChangeDivider} />

            <View style={styles.statusChangeRow}>
              <Text style={styles.statusChangeLabel}>New status</Text>
              <Text
                style={[
                  styles.statusChangeValue,
                  {
                    color: statusPopup.isDowngrade
                      ? colors.warning
                      : colors.primary,
                  },
                ]}
              >
                {statusPopup.to}
              </Text>
            </View>
          </View>
        ) : null}
      </InfoPopup>
    </SafeAreaView>
  );
};

export default BillCalculationScreen;
