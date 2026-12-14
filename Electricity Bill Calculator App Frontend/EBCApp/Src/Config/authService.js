// Thin wrapper around Firebase Auth so screens don't import firebase directly.

import {
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth } from "./FirebaseConfig";
import { clearAllUserBillDataCaches } from "../Common/Utils/cacheStorage";

/**
 * Create a new account and set the displayName.
 * Returns { success, user, error }.
 *
 * Callers should invoke `sendVerificationEmail(user)` after any required
 * backend registration succeeds, and `deleteAuthUser(user)` to roll back on
 * failure.
 */
export const signUpWithEmail = async (email, password, fullName) => {
  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );

    if (fullName) {
      await updateProfile(credential.user, { displayName: fullName.trim() });
    }

    return { success: true, user: credential.user, error: null };
  } catch (error) {
    return { success: false, user: null, error };
  }
};

/**
 * Send an email verification link to a Firebase user (non-fatal).
 * Returns { success, error }.
 */
export const sendVerificationEmail = async (user) => {
  if (!user) return { success: false, error: null };
  try {
    await sendEmailVerification(user);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error };
  }
};

/**
 * Delete a newly created Firebase Auth user (used to roll back failed signup).
 * Returns { success, error }.
 */
export const deleteAuthUser = async (user) => {
  if (!user) return { success: false, error: null };
  try {
    await deleteUser(user);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error };
  }
};

/**
 * Sign in an existing user.
 * Returns { success, user, error }.
 */
export const signInWithEmail = async (email, password) => {
  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password,
    );
    return { success: true, user: credential.user, error: null };
  } catch (error) {
    return { success: false, user: null, error };
  }
};

/**
 * Send a password reset email.
 * Returns { success, error }.
 */
export const sendResetEmail = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error };
  }
};

/**
 * Sign in with Google on Expo Web via Firebase popup (forces account chooser).
 * Returns { success, user, error }.
 */
export const signInWithGooglePopup = async () => {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const credential = await signInWithPopup(auth, provider);
    return { success: true, user: credential.user, error: null };
  } catch (error) {
    return { success: false, user: null, error };
  }
};

/**
 * Sign in with a Google OAuth ID token (used on Android & iOS via expo-auth-session).
 * Returns { success, user, error }.
 */
export const signInWithGoogleIdToken = async (idToken, accessToken = null) => {
  try {
    const googleCredential = GoogleAuthProvider.credential(
      idToken || null,
      accessToken || null,
    );
    const credential = await signInWithCredential(auth, googleCredential);
    return { success: true, user: credential.user, error: null };
  } catch (error) {
    // On Android, an ID token issued for an Android OAuth Client ID can be
    // rejected by Firebase JS SDK with `auth/invalid-credential` if its `aud`
    // does not match the Web Client ID. Falling back to the Google access token
    // verifies directly with Google and signs in cleanly.
    if (error?.code === "auth/invalid-credential" && accessToken) {
      try {
        const fallbackCredential = GoogleAuthProvider.credential(
          null,
          accessToken,
        );
        const credential = await signInWithCredential(auth, fallbackCredential);
        return { success: true, user: credential.user, error: null };
      } catch (fallbackError) {
        return { success: false, user: null, error: fallbackError };
      }
    }
    return { success: false, user: null, error };
  }
};

/**
 * Sign the current user out.
 * Returns { success, error }.
 */
export const signOutUser = async () => {
  const uid = auth.currentUser?.uid || null;
  try {
    await clearAllUserBillDataCaches(uid);
    await signOut(auth);
    return { success: true, error: null };
  } catch (error) {
    return { success: false, error };
  }
};
