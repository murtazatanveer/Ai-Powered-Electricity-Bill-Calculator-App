import { View, Text } from "react-native";

import { useThemedStyles } from "../../Theme";
import FormInput from "../../Auth/Components/FormInput";
import InfoBanner from "../../Auth/Components/InfoBanner";
import BillImagePicker from "../../BillDataScreen/Components/BillImagePicker";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xl,
    },
    hint: {
      ...typography.captionSm,
      color: colors.textMuted,
      textAlign: "center",
      marginBottom: spacing.lg,
    },
    fieldLocked: {
      opacity: 0.45,
    },
    orRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      marginVertical: spacing.md,
    },
    orLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    orText: {
      ...typography.captionMd,
      color: colors.textMuted,
    },
  };
};

const MeterReadingsCard = ({
  hint = "",
  requiredMonths = [],
  readings = {},
  fieldErrors = {},
  hasImage = false,
  hasManualInput = false,
  isLoading = false,
  onChangeReading,
  billImage,
  imageError,
  onPickImage,
  onRemoveImage,
  banner,
  onHideBanner,
}) => {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      {hint ? (
        <Text style={styles.hint} maxFontSizeMultiplier={1.35}>
          {hint}
        </Text>
      ) : null}

      {requiredMonths.map((month) => (
        <View key={month} style={hasImage ? styles.fieldLocked : null}>
          <FormInput
            label={`Meter reading at the end of ${month}`}
            value={readings[month] || ""}
            onChangeText={(text) => onChangeReading?.(month, text)}
            placeholder="e.g. 12450"
            error={fieldErrors[month]}
            keyboardType="number-pad"
            editable={!isLoading && !hasImage}
          />
        </View>
      ))}

      <View style={styles.orRow}>
        <View style={styles.orLine} />
        <Text style={styles.orText} maxFontSizeMultiplier={1.3}>
          OR
        </Text>
        <View style={styles.orLine} />
      </View>

      <BillImagePicker
        label="Recent Bill Image"
        required={false}
        image={billImage}
        onChange={onPickImage}
        onRemove={onRemoveImage}
        error={imageError}
        disabled={isLoading || hasManualInput}
      />

      {banner ? (
        <InfoBanner
          type={banner.type}
          message={banner.message}
          onHide={onHideBanner}
        />
      ) : null}
    </View>
  );
};

export default MeterReadingsCard;
