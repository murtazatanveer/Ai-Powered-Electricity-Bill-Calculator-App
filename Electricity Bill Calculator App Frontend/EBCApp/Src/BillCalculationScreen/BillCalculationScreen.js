import { useEffect, useRef, useState } from "react";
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
import { imageToFormPart } from "../BillDataScreen/Utils/validateBillImage";
import SlabBreakdownCard from "../Common/Components/SlabBreakdownCard";
import BillBreakdownCard from "../Common/Components/BillBreakdownCard";

import { describeStatusChange } from "./Utils/statusChange";
import apiClient, { getDisplayMessage } from "../Config/apiClient";
import { API_ENDPOINTS } from "../Config/ApiEndpoint";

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

  // ---------- Form state ----------
  const [units, setUnits] = useState("");
  const [fpa, setFpa] = useState("");
  const [qta, setQta] = useState("");
  const [meterImage, setMeterImage] = useState(null);

  const hasManualUnits = units.length > 0;
  const hasImage = !!meterImage;

  const [errors, setErrors] = useState({ units: "", fpa: "", qta: "" });
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [bill, setBill] = useState(null);

  const [errorPopup, setErrorPopup] = useState({
    visible: false,
    title: "",
    message: "",
  });

  const showErrorPopup = (title, message) => {
    setErrorPopup({ visible: true, title, message });
  };

  const closeErrorPopup = () => {
    setErrorPopup({ visible: false, title: "", message: "" });
  };

  const [statusPopup, setStatusPopup] = useState({
    visible: false,
    title: "",
    message: "",
    isDowngrade: false,
    from: "",
    to: "",
  });

  const closeStatusPopup = () => {
    setStatusPopup({
      visible: false,
      title: "",
      message: "",
      isDowngrade: false,
      from: "",
      to: "",
    });
  };

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const formTranslateY = useRef(new Animated.Value(16)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(formTranslateY, {
          toValue: 0,
          duration: 320,
          useNativeDriver: true,
        }),
        Animated.timing(formOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [headerOpacity, formTranslateY, formOpacity]);

  const validate = () => {
    const next = { units: "", fpa: "", qta: "" };

    // With a meter image selected, units come from the image, not the field.
    if (!hasImage && !units.trim())
      next.units = "Enter units or upload a meter image";
    else if (!hasImage) {
      const n = Number(units);
      if (!Number.isFinite(n)) next.units = "Enter a valid number";
      else if (n < 0) next.units = "Units cannot be negative";
      else if (!Number.isInteger(n))
        next.units = "Units must be a whole number";
    }

    if (fpa.trim()) {
      const f = Number(fpa);
      if (Number.isNaN(f)) next.fpa = "Enter a valid number";
      else if (f < 0) next.fpa = "FPA cannot be negative";
    }
    if (qta.trim()) {
      const q = Number(qta);
      if (Number.isNaN(q)) next.qta = "Enter a valid number";
      else if (q < 0) next.qta = "QTA cannot be negative";
    }

    return next;
  };

  const clearField = (field) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));

  const clearBanner = () =>
    setBanner((prev) => (prev.type ? { type: null, message: "" } : prev));

  const handleUnitsChange = (v) => {
    setUnits(v.replace(/[^0-9]/g, ""));
    clearField("units");
    clearBanner();
  };

  const sanitizeNonNegativeDecimal = (v) => {
    const cleaned = v.replace(/[^0-9.]/g, "");
    const [intPart, ...rest] = cleaned.split(".");
    return rest.length > 0 ? `${intPart}.${rest.join("")}` : intPart;
  };

  const handleFpaChange = (v) => {
    setFpa(sanitizeNonNegativeDecimal(v));
    clearField("fpa");
    clearBanner();
  };

  const handleQtaChange = (v) => {
    setQta(sanitizeNonNegativeDecimal(v));
    clearField("qta");
    clearBanner();
  };

  const handleCalculate = async () => {
    const nextErrors = validate();
    const hasErrors = Object.values(nextErrors).some(Boolean);

    if (hasErrors) {
      setErrors(nextErrors);
      setBanner({
        type: "error",
        message: "Please fix the highlighted fields.",
      });
      return;
    }

    setErrors({ units: "", fpa: "", qta: "" });
    setIsLoading(true);
    setBanner({ type: null, message: "" });
    setBill(null);

    try {
      let result;
      if (meterImage) {
        const formData = new FormData();
        formData.append("billImage", await imageToFormPart(meterImage));
        formData.append("FPA", String(Number(fpa) || 0));
        formData.append("QTA", String(Number(qta) || 0));
        result = await apiClient.postForm(
          API_ENDPOINTS.BILL.METER_READING,
          formData,
        );
      } else {
        result = await apiClient.post(API_ENDPOINTS.BILL.CALCULATE, {
          units: Number(units),
          FPA: Number(fpa) || 0,
          QTA: Number(qta) || 0,
        });
      }

      setIsLoading(false);

      if (!result.success) {
        let title = "Request Failed";
        let fallback = "Something went wrong. Please try again.";

        if (result.status === 401) {
          title = "Session Expired";
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 409) {
          title = "Setup Incomplete";
          fallback =
            "Please complete your bill details before calculating a bill.";
        } else if (result.status === 422) {
          title = "Invalid Reading";
          fallback = "The reading you entered is not valid.";
        } else if (result.status === 413) {
          title = "Image Too Large";
          fallback =
            "Image is too large for the server. Please choose a smaller file.";
        } else if (result.status === 415) {
          title = "Unsupported Image";
          fallback = "Unsupported image format. Please try PNG or JPG.";
        } else if (result.status === 500) {
          title = "Server Error";
          fallback = "Something went wrong on the server.";
        } else if (result.status === 0) {
          title = "Network Error";
        }

        showErrorPopup(title, getDisplayMessage(result, fallback));
        if (meterImage) setMeterImage(null);
        return;
      }

      setBill(result.data);

      const change = describeStatusChange(
        result.data?.statusUpdated,
        result.data?.previousStatus,
        result.data?.status,
      );

      if (change.changed) {
        setStatusPopup({
          visible: true,
          title: change.title,
          message: change.message,
          isDowngrade: change.isDowngrade,
          from: result.data.previousStatus,
          to: result.data.status,
        });
      }
    } catch {
      setIsLoading(false);
      showErrorPopup(
        "Unexpected Error",
        "Something went wrong. Please try again.",
      );
      if (meterImage) setMeterImage(null);
    }
  };

  const handleImagePick = (image) => {
    setMeterImage(image);
    clearField("units");
    clearBanner();
  };

  const handleImageReject = (message) => {
    showErrorPopup("Invalid Image", message);
  };

  const handleBack = () => {
    if (navigation?.goBack) navigation.goBack();
    else navigation?.navigate?.("MainTabs", { screen: "ReadingsScreen" });
  };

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
