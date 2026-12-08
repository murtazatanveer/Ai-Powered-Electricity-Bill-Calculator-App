import { useCallback } from "react";
import { signInWithGooglePopup } from "./authService";

const CANCELLED_CODES = new Set([
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
]);

/**
 * Expo Web Google OAuth hook (resolved automatically by Metro on Web).
 * Uses Firebase's built-in `signInWithPopup` with Google account selection.
 */
export const useGoogleAuth = () => {
  const promptGoogleSignIn = useCallback(async () => {
    const result = await signInWithGooglePopup();

    if (result.success) {
      return { success: true, cancelled: false, user: result.user, error: null };
    }

    const cancelled = CANCELLED_CODES.has(result.error?.code);
    return {
      success: false,
      cancelled,
      user: null,
      error: cancelled ? null : result.error,
    };
  }, []);

  return { promptGoogleSignIn, isReady: true };
};

export default useGoogleAuth;
