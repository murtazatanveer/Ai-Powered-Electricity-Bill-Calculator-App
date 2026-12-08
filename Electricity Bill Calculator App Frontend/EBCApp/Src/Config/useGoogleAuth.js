import { useCallback } from "react";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { signInWithGoogleIdToken } from "./authService";

WebBrowser.maybeCompleteAuthSession();

const WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || undefined;
const ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?.trim() || undefined;
const IOS_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || undefined;

/**
 * Native (Android & iOS) Google OAuth hook using `expo-auth-session` +
 * Firebase `signInWithCredential`.
 */
export const useGoogleAuth = () => {
  const hasNativeClientId =
    Platform.OS === "android"
      ? Boolean(ANDROID_CLIENT_ID || WEB_CLIENT_ID)
      : Boolean(IOS_CLIENT_ID || WEB_CLIENT_ID);

  const [request, , promptAsync] = Google.useIdTokenAuthRequest({
    clientId: WEB_CLIENT_ID,
    androidClientId: ANDROID_CLIENT_ID,
    iosClientId: IOS_CLIENT_ID,
    selectAccount: true,
  });

  const promptGoogleSignIn = useCallback(async () => {
    if (!hasNativeClientId) {
      return {
        success: false,
        cancelled: false,
        user: null,
        error: new Error(
          "Google Sign-In is not configured for this platform yet. Please add your Google OAuth Client ID to .env.",
        ),
      };
    }

    if (!request) {
      return {
        success: false,
        cancelled: false,
        user: null,
        error: new Error("Google Sign-In is still initializing. Please try again."),
      };
    }

    const authResult = await promptAsync();

    if (authResult?.type === "cancel" || authResult?.type === "dismiss") {
      return { success: false, cancelled: true, user: null, error: null };
    }

    if (authResult?.type !== "success") {
      return {
        success: false,
        cancelled: false,
        user: null,
        error: new Error("Google sign-in did not complete. Please try again."),
      };
    }

    const idToken =
      authResult.params?.id_token || authResult.authentication?.idToken;

    if (!idToken) {
      return {
        success: false,
        cancelled: false,
        user: null,
        error: new Error(
          "Could not retrieve Google ID token. Please check your OAuth Client ID configuration.",
        ),
      };
    }

    const firebaseResult = await signInWithGoogleIdToken(idToken);
    if (!firebaseResult.success) {
      return {
        success: false,
        cancelled: false,
        user: null,
        error: firebaseResult.error,
      };
    }

    return {
      success: true,
      cancelled: false,
      user: firebaseResult.user,
      error: null,
    };
  }, [hasNativeClientId, promptAsync, request]);

  return { promptGoogleSignIn, isReady: Boolean(request) || !hasNativeClientId };
};

export default useGoogleAuth;
