import { useCallback, useState } from "react";

import useGoogleAuth from "../../Config/useGoogleAuth";
import { signOutUser } from "../../Config/authService";
import { getFriendlyFirebaseError } from "../../Config/firebaseErrors";
import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";

const sanitizeFullName = (rawName) => {
  const cleaned = (rawName || "")
    .replace(/[^a-zA-Z\s'-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned.length > 2 ? cleaned : "Google User";
};

/**
 * Shared Google OAuth sign-in flow used by WelcomeScreen, LoginScreen, and SignUpScreen.
 * Preserves Firebase emailVerified checks, Swagger UI ID token logging,
 * backend credential sync, and post-auth navigation to PaginatedPageSliderScreen.
 */
const useGoogleSignInFlow = ({ navigation, onError, onClearError } = {}) => {
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { promptGoogleSignIn } = useGoogleAuth();

  const handleGoogleSignIn = useCallback(async () => {
    if (isGoogleLoading) return;

    setIsGoogleLoading(true);
    onClearError?.();

    try {
      const result = await promptGoogleSignIn();

      if (result.cancelled) {
        return;
      }

      if (!result.success || !result.user) {
        onError?.(getFriendlyFirebaseError(result.error));
        return;
      }

      if (!result.user.emailVerified) {
        await signOutUser();
        onError?.(
          "Your Google account email is not verified. Please verify it and try again.",
        );
        return;
      }

      // Log Firebase ID token for Swagger UI backend testing
      try {
        const token = await result.user.getIdToken();
        console.log("=== Google Auth Success ===");
        console.log("UID:", result.user.uid);
        console.log("Email:", result.user.email);
        console.log("ID Token:", token);
        console.log("===========================");
      } catch (tokenErr) {
        console.warn("Could not retrieve token:", tokenErr?.message);
      }

      const apiResult = await apiClient.post(
        API_ENDPOINTS.USER.ADD_CREDENTIALS,
        { fullName: sanitizeFullName(result.user.displayName) },
      );

      if (!apiResult.success && apiResult.status !== 409) {
        await signOutUser();
        onError?.(
          getDisplayMessage(
            apiResult,
            "Could not complete Google sign-in. Please try again.",
          ),
        );
        return;
      }

      if (navigation?.reset) {
        navigation.reset({
          index: 0,
          routes: [{ name: "PaginatedPageSliderScreen" }],
        });
      } else if (navigation?.replace) {
        navigation.replace("PaginatedPageSliderScreen");
      } else {
        navigation?.navigate?.("PaginatedPageSliderScreen");
      }
    } catch (err) {
      onError?.(
        getFriendlyFirebaseError(err) ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setIsGoogleLoading(false);
    }
  }, [isGoogleLoading, navigation, onClearError, onError, promptGoogleSignIn]);

  return { handleGoogleSignIn, isGoogleLoading };
};

export default useGoogleSignInFlow;
