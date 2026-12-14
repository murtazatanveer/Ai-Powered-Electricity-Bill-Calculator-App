import { View, Text, Image, Pressable, Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useTheme, useThemedStyles } from "../../Theme";
import { resolvePickedImageSize } from "../Utils/validateBillImage";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    fieldGroup: {
      marginBottom: 0,
    },
    disabledGroup: {
      opacity: 0.45,
    },
    fieldLabel: {
      ...typography.captionMd,
      color: colors.text,
      marginBottom: spacing.xs,
    },
    requiredStar: {
      color: colors.error,
    },
    uploadBox: {
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderStyle: "dashed",
      borderRadius: 16,
      paddingVertical: spacing.xl,
      paddingHorizontal: spacing.lg,
      alignItems: "center",
      gap: spacing.xs,
    },
    uploadBoxError: {
      borderColor: colors.error,
      backgroundColor: colors.errorSurface,
    },
    uploadBoxPressed: {
      backgroundColor: colors.primarySoft,
    },
    uploadTitle: {
      ...typography.bodyStrong,
      color: colors.text,
    },
    uploadSubtitle: {
      ...typography.captionSm,
      color: colors.textMuted,
      textAlign: "center",
    },
    previewCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surfaceSoft,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 16,
      padding: spacing.md,
      gap: spacing.md,
    },
    previewThumb: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: colors.surface,
    },
    previewInfo: {
      flex: 1,
    },
    previewName: {
      ...typography.bodyStrong,
      fontSize: 14,
      color: colors.text,
    },
    previewHint: {
      ...typography.captionSm,
      color: colors.primary,
      marginTop: 2,
    },
    removeButton: {
      paddingHorizontal: spacing.sm + 2,
      paddingVertical: spacing.xs + 2,
      borderRadius: 999,
      backgroundColor: colors.errorSurface,
    },
    removeText: {
      ...typography.captionSm,
      color: colors.error,
    },
    errorText: {
      ...typography.captionSm,
      color: colors.error,
      marginTop: spacing.xs,
    },
  };
};

const BillImagePicker = ({
  image,
  onChange,
  onRemove,
  error,
  label = "Bill Image",
  required = true,
  disabled = false,
}) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const handlePick = async () => {
    if (disabled) return;
    try {
      if (Platform.OS !== "web") {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          onChange?.(null);
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
        exif: false,
      });

      if (result.canceled || !result.assets?.length) {
        return;
      }

      const asset = result.assets[0];

      onChange?.({
        uri: asset.uri,
        name: asset.fileName || `bill-${Date.now()}.jpg`,
        type: asset.mimeType || "image/jpeg",
        size: resolvePickedImageSize(asset),
        width: asset.width || null,
        height: asset.height || null,
      });
    } catch (err) {
      console.warn("[BillImagePicker] pick failed:", err?.message);
    }
  };

  return (
    <View style={[styles.fieldGroup, disabled && styles.disabledGroup]}>
      <Text style={styles.fieldLabel} maxFontSizeMultiplier={1.3}>
        {label}
        {required ? <Text style={styles.requiredStar}> *</Text> : null}
      </Text>

      {!image ? (
        <Pressable
          style={({ pressed }) => [
            styles.uploadBox,
            error && styles.uploadBoxError,
            pressed && styles.uploadBoxPressed,
          ]}
          onPress={handlePick}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          accessibilityLabel="Upload a bill image"
        >
          <Text
            style={[styles.uploadTitle, error && { color: colors.error }]}
            maxFontSizeMultiplier={1.3}
          >
            Upload a bill image
          </Text>
          <Text style={styles.uploadSubtitle} maxFontSizeMultiplier={1.3}>
            Tap to select from{" "}
            {Platform.OS === "web" ? "your files" : "gallery"}
          </Text>
        </Pressable>
      ) : (
        <View style={styles.previewCard}>
          <Image
            source={{ uri: image.uri }}
            style={styles.previewThumb}
            resizeMode="cover"
          />
          <View style={styles.previewInfo}>
            <Text
              style={styles.previewName}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              {image.name}
            </Text>
            <Text style={styles.previewHint} maxFontSizeMultiplier={1.25}>
              Ready to upload
            </Text>
          </View>
          <Pressable
            onPress={onRemove}
            style={styles.removeButton}
            accessibilityRole="button"
            accessibilityLabel="Remove selected bill image"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.removeText} maxFontSizeMultiplier={1.25}>
              Remove
            </Text>
          </Pressable>
        </View>
      )}

      {error ? (
        <Text style={styles.errorText} maxFontSizeMultiplier={1.3}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

export default BillImagePicker;
