import { Platform } from "react-native";
import { File as ExpoFile } from "expo-file-system";

// Allowed image MIME types
export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/heic",
  "image/heif",
];

// 1.5 MB in bytes
export const MAX_IMAGE_SIZE_BYTES = 1.5 * 1024 * 1024;

/**
 * Validates an image asset from expo-image-picker.
 * Returns { valid: boolean, message?: string }.
 *
 * @param {{ uri, name, type, size }} image
 */
export const validateBillImage = (image) => {
  if (!image) {
    return { valid: false, message: "Please upload a bill image." };
  }

  // ---- Type check ----
  // On web the picker provides `type` (MIME).
  // On some native devices only the filename extension is reliable —
  // fall back to checking the name's extension if type is missing.
  const mime = (image.type || "").toLowerCase();
  const nameLower = (image.name || "").toLowerCase();

  const hasValidMime = mime && ALLOWED_IMAGE_TYPES.includes(mime);
  const hasValidExtension = /\.(png|jpe?g|webp|heic|heif)$/i.test(nameLower);

  if (!hasValidMime && !hasValidExtension) {
    return {
      valid: false,
      message:
        "Unsupported image format. Please use PNG, JPG, JPEG, WEBP, HEIC, or HEIF.",
    };
  }

  // ---- Size check ----
  if (typeof image.size === "number" && image.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      message: "Image is too large. Please choose an image under 1.5 MB.",
    };
  }

  return { valid: true };
};

/**
 * Resolves the exact byte size of an expo-image-picker asset.
 * On Android, `asset.fileSize` is sometimes null/undefined; fall back to
 * reading the file metadata via expo-file-system.
 */
export const resolvePickedImageSize = (asset) => {
  if (typeof asset?.fileSize === "number" && asset.fileSize > 0) {
    return asset.fileSize;
  }
  if (Platform.OS !== "web" && asset?.uri) {
    try {
      const info = new ExpoFile(asset.uri);
      if (typeof info.size === "number" && info.size > 0) {
        return info.size;
      }
    } catch {
      // Ignore file-stat failures; validation will proceed without size
    }
  }
  return null;
};

const resolveMimeType = (image) => {
  const raw = (image?.type || "").toLowerCase().trim();
  if (raw.startsWith("image/")) {
    return raw === "image/jpg" ? "image/jpeg" : raw;
  }
  const name = (image?.name || image?.uri || "").toLowerCase();
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".heic")) return "image/heic";
  if (name.endsWith(".heif")) return "image/heif";
  return "image/jpeg";
};

/**
 * Converts an expo-image-picker asset into a Blob/File ready for FormData.
 * Handles both web (fetch from blob URL) and native (file:// URI part).
 */
export const imageToFormPart = async (image) => {
  const mimeType = resolveMimeType(image);
  const fileName = image.name || "bill.jpg";

  // On web we can fetch the blob URL and wrap it in a File
  if (Platform.OS === "web" && typeof File !== "undefined") {
    const res = await fetch(image.uri);
    const blob = await res.blob();
    return new File([blob], fileName, {
      type: mimeType || blob.type || "image/jpeg",
    });
  }

  // On native (Android / iOS), React Native's FormData accepts { uri, name, type }
  return {
    uri: image.uri,
    name: fileName,
    type: mimeType,
  };
};
