import { useCallback } from "react";
import { Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as AuthSession from "expo-auth-session";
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

  const androidRedirectUri =
    Platform.OS === "android" && ANDROID_CLIENT_ID
      ? `com.googleusercontent.apps.${ANDROID_CLIENT_ID.replace(/\.apps\.googleusercontent\.com$/i, "")}:/oauth2redirect/google`
      : undefined;

  const [request, , promptAsync] = Google.useAuthRequest({
    clientId: WEB_CLIENT_ID || "unconfigured-web-client-id",
    androidClientId:
      ANDROID_CLIENT_ID || WEB_CLIENT_ID || "unconfigured-android-client-id",
    iosClientId:
      IOS_CLIENT_ID || WEB_CLIENT_ID || "unconfigured-ios-client-id",
    ...(androidRedirectUri ? { redirectUri: androidRedirectUri } : {}),
    scopes: ["openid", "profile", "email"],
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

    let idToken =
      authResult.authentication?.idToken || authResult.params?.id_token || null;
    let accessToken =
      authResult.authentication?.accessToken ||
      authResult.params?.access_token ||
      null;

    // On Android (Authorization Code + PKCE), exchange `code` for tokens if
    // expo-auth-session did not auto-exchange it yet.
    if (!idToken && !accessToken && authResult.params?.code) {
      const activeClientId =
        Platform.OS === "android"
          ? ANDROID_CLIENT_ID || WEB_CLIENT_ID
          : IOS_CLIENT_ID || WEB_CLIENT_ID;
      try {
        const tokenResponse = await AuthSession.exchangeCodeAsync(
          {
            clientId: activeClientId,
            code: authResult.params.code,
            redirectUri: request.redirectUri,
            extraParams: request.codeVerifier
              ? { code_verifier: request.codeVerifier }
              : undefined,
          },
          Google.discovery,
        );
        idToken = tokenResponse?.idToken || null;
        accessToken = tokenResponse?.accessToken || null;
      } catch (exchangeErr) {
        return {
          success: false,
          cancelled: false,
          user: null,
          error: exchangeErr,
        };
      }
    }

    if (!idToken && !accessToken) {
      return {
        success: false,
        cancelled: false,
        user: null,
        error: new Error(
          "Could not retrieve Google ID token. Please check your OAuth Client ID configuration.",
        ),
      };
    }

    const firebaseResult = await signInWithGoogleIdToken(idToken, accessToken);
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
