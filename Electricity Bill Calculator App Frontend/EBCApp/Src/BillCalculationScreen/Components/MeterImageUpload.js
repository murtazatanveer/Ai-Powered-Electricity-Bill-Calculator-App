import { View, Text, Image, Pressable, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useTheme, useThemedStyles } from "../../Theme";
import {
  validateBillImage,
  resolvePickedImageSize,
} from "../../BillDataScreen/Utils/validateBillImage";

const createStyles = (theme) => {
  const { colors, spacing, typography } = theme;
  return {
    orRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      marginBottom: spacing.lg,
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
    uploadButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: spacing.sm,
      minHeight: 48,
      paddingHorizontal: spacing.lg,
      backgroundColor: "transparent",
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 0,
      marginBottom: spacing.lg,
    },
    uploadButtonDisabled: {
      opacity: 0.4,
      borderColor: colors.border,
    },
    uploadButtonPressed: {
      opacity: 0.75,
    },
    uploadText: {
      ...typography.buttonSm,
      color: colors.primary,
    },
    previewCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
      padding: spacing.md,
      borderWidth: 1.5,
      borderColor: colors.primary,
      borderRadius: 16,
      backgroundColor: "transparent",
      marginBottom: spacing.lg,
    },
    previewThumb: {
      width: 44,
      height: 44,
      borderRadius: 10,
      backgroundColor: colors.surfaceSoft,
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
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: 999,
      backgroundColor: colors.errorSurface,
    },
    removeText: {
      ...typography.captionSm,
      color: colors.error,
    },
  };
};

const MeterImageUpload = ({ image, disabled, onPick, onRemove, onReject }) => {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);

  const handlePick = async () => {
    try {
      if (Platform.OS !== "web") {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          onReject?.("Photo library access is needed to upload a meter image.");
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 1,
        exif: false,
      });

      if (result.canceled || !result.assets?.length) return;

      const asset = result.assets[0];
      const picked = {
        uri: asset.uri,
        name: asset.fileName || `meter-${Date.now()}.jpg`,
        type: asset.mimeType || "image/jpeg",
        size: resolvePickedImageSize(asset),
      };

      const check = validateBillImage(picked);
      if (!check.valid) {
        onReject?.(check.message);
        return;
      }

      onPick?.(picked);
    } catch (err) {
      console.warn("[MeterImageUpload] pick failed:", err?.message);
    }
  };

  return (
    <View>
      <View style={styles.orRow}>
        <View style={styles.orLine} />
        <Text style={styles.orText} maxFontSizeMultiplier={1.3}>
          OR
        </Text>
        <View style={styles.orLine} />
      </View>

      {!image ? (
        <Pressable
          onPress={handlePick}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel="Upload meter image"
          accessibilityState={{ disabled: !!disabled }}
          style={({ pressed }) => [
            styles.uploadButton,
            disabled && styles.uploadButtonDisabled,
            pressed && styles.uploadButtonPressed,
          ]}
        >
          <Ionicons
            name="cloud-upload-outline"
            size={20}
            color={disabled ? colors.textMuted : colors.primary}
          />
          <Text
            style={[styles.uploadText, disabled && { color: colors.textMuted }]}
            maxFontSizeMultiplier={1.3}
          >
            Upload Meter Image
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
              Ready to calculate
            </Text>
          </View>
          <Pressable
            onPress={onRemove}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel="Remove meter image"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            style={[styles.removeButton, disabled && { opacity: 0.5 }]}
          >
            <Text style={styles.removeText} maxFontSizeMultiplier={1.25}>
              Remove
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
};

export default MeterImageUpload;
