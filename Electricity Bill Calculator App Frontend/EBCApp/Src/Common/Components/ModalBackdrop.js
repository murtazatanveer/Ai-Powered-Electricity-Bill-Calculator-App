import { Platform, StyleSheet, View } from "react-native";
import { BlurView } from "expo-blur";
import { useTheme } from "../../Theme";

/**
 * Shared popup backdrop:
 * - iOS & Web: native/CSS backdrop blur via expo-blur + subtle themed scrim.
 * - Android: clean dimmed scrim (avoids Expo Go / SDK 58 BlurView warnings and
 *   separate-window Modal blur crashes on Android).
 */
const ModalBackdrop = () => {
  const { isDark } = useTheme();

  if (Platform.OS === "android") {
    return (
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: isDark
              ? "rgba(4, 18, 12, 0.74)"
              : "rgba(6, 28, 18, 0.56)",
          },
        ]}
      />
    );
  }

  return (
    <>
      <BlurView
        intensity={isDark ? 45 : 35}
        tint={isDark ? "dark" : "light"}
        style={StyleSheet.absoluteFillObject}
      />
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFillObject,
          {
            backgroundColor: isDark
              ? "rgba(0, 0, 0, 0.45)"
              : "rgba(15, 23, 42, 0.25)",
          },
        ]}
      />
    </>
  );
};

export default ModalBackdrop;
