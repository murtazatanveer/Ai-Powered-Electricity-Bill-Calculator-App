import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";

const STORAGE_PREFIX = "ebcapp.profilePhoto.";
const HIDDEN_PREFIX = "ebcapp.profilePhotoHidden.";
const DIR_NAME = "profile-photos";
const WEB_MAX_DIMENSION = 512;
const WEB_JPEG_QUALITY = 0.82;

const storageKey = (uid) => `${STORAGE_PREFIX}${uid}`;
const hiddenKey = (uid) => `${HIDDEN_PREFIX}${uid}`;

const setHidden = async (uid, hidden) => {
  if (hidden) {
    await AsyncStorage.setItem(hiddenKey(uid), "1");
  } else {
    await AsyncStorage.removeItem(hiddenKey(uid));
  }
};

const blobToDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error || new Error("read failed"));
    reader.onload = () =>
      resolve(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(blob);
  });

const downscaleBlob = (blob) =>
  new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const image = new window.Image();

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("decode failed"));
    };

    image.onload = () => {
      try {
        const width = image.naturalWidth || 1;
        const height = image.naturalHeight || 1;
        const scale = Math.min(1, WEB_MAX_DIMENSION / Math.max(width, height));
        const targetWidth = Math.max(1, Math.round(width * scale));
        const targetHeight = Math.max(1, Math.round(height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const context = canvas.getContext("2d");
        context.fillStyle = "#FFFFFF";
        context.fillRect(0, 0, targetWidth, targetHeight);
        context.drawImage(image, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL("image/jpeg", WEB_JPEG_QUALITY));
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.src = objectUrl;
  });

const webPhotoToDataUrl = async (sourceUri) => {
  const blob = await fetch(sourceUri).then((response) => response.blob());
  try {
    return await downscaleBlob(blob);
  } catch {
    return blobToDataUrl(blob);
  }
};

const ensureDirectory = () => {
  const dir = new Directory(Paths.document, DIR_NAME);
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
};

const destinationFor = (uid) => new File(ensureDirectory(), `${uid}.jpg`);

export const isProfilePhotoHidden = async (uid) => {
  if (!uid) return false;
  try {
    return (await AsyncStorage.getItem(hiddenKey(uid))) === "1";
  } catch {
    return false;
  }
};

export const loadProfilePhoto = async (uid) => {
  if (!uid) return null;
  try {
    const stored = await AsyncStorage.getItem(storageKey(uid));
    if (!stored) return null;
    if (Platform.OS === "web") {
      if (stored.startsWith("blob:")) {
        await AsyncStorage.removeItem(storageKey(uid));
        return null;
      }
      return stored;
    }
    const file = new File(stored);
    return file.exists ? file.uri : null;
  } catch {
    return null;
  }
};

export const savePickedProfilePhoto = async (uid, sourceUri) => {
  if (!uid || !sourceUri) return null;
  try {
    if (Platform.OS === "web") {
      const dataUrl = await webPhotoToDataUrl(sourceUri);
      await AsyncStorage.setItem(storageKey(uid), dataUrl);
      await setHidden(uid, false);
      return dataUrl;
    }
    const destination = destinationFor(uid);
    const source = new File(sourceUri);
    await source.copy(destination, { overwrite: true });
    await AsyncStorage.setItem(storageKey(uid), destination.uri);
    await setHidden(uid, false);
    return destination.uri;
  } catch {
    return null;
  }
};

export const saveRemoteProfilePhoto = async (uid, remoteUrl) => {
  if (!uid || !remoteUrl) return null;
  try {
    if (Platform.OS === "web") {
      await AsyncStorage.setItem(storageKey(uid), remoteUrl);
      await setHidden(uid, false);
      return remoteUrl;
    }
    const destination = destinationFor(uid);
    const downloaded = await File.downloadFileAsync(remoteUrl, destination, {
      idempotent: true,
    });
    await AsyncStorage.setItem(storageKey(uid), downloaded.uri);
    await setHidden(uid, false);
    return downloaded.uri;
  } catch {
    return null;
  }
};

export const clearProfilePhoto = async (uid) => {
  if (!uid) return false;
  try {
    const stored = await AsyncStorage.getItem(storageKey(uid));
    if (Platform.OS !== "web" && stored) {
      const file = new File(stored);
      if (file.exists) file.delete();
    }
    await AsyncStorage.removeItem(storageKey(uid));
    await setHidden(uid, true);
    return true;
  } catch {
    return false;
  }
};

export default {
  loadProfilePhoto,
  isProfilePhotoHidden,
  savePickedProfilePhoto,
  saveRemoteProfilePhoto,
  clearProfilePhoto,
};
