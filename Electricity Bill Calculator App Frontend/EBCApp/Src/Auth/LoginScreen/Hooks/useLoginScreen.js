import { useCallback, useRef, useState } from "react";

import useGoogleSignInFlow from "../../../Common/Hooks/useGoogleSignInFlow";
import {
  signInWithEmail,
  sendVerificationEmail,
  signOutUser,
} from "../../../Config/authService";
import {
  getFriendlyFirebaseError,
  getFirebaseErrorField,
} from "../../../Config/firebaseErrors";
import { validateEmail } from "../../Utils/validators";

const validatePassword = (value) => {
  if (!value) return "Password is required";
  return "";
};

const useLoginScreen = ({ navigation } = {}) => {
  // ---------- Form state ----------
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });

  // ---------- Feedback & toast state ----------
  const [banner, setBanner] = useState({
    type: null,
    message: "",
    isUnverified: false,
  });
  const [isResending, setIsResending] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: "" });

  const passwordInputRef = useRef(null);

  const handleGoogleError = useCallback((message) => {
    setBanner({ type: "error", message, isUnverified: false });
  }, []);

  const handleClearBanner = useCallback(() => {
    setBanner({ type: null, message: "", isUnverified: false });
  }, []);

  const { handleGoogleSignIn, isGoogleLoading } = useGoogleSignInFlow({
    navigation,
    onError: handleGoogleError,
    onClearError: handleClearBanner,
  });

  const isBusy = isLoading || isGoogleLoading || isResending;

  const showComingSoon = (provider) => {
    setToast({ visible: true, message: `${provider} sign-in is coming soon` });
  };

  const hideToast = useCallback(() => {
    setToast({ visible: false, message: "" });
  }, []);

  const handleEmailChange = (value) => {
    setEmail(value);
    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
    if (banner.type && !banner.isUnverified) {
      setBanner({ type: null, message: "", isUnverified: false });
    }
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
    if (banner.type && !banner.isUnverified) {
      setBanner({ type: null, message: "", isUnverified: false });
    }
  };

  const handleResendVerification = async () => {
    if (isBusy) return;

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      return;
    }

    setIsResending(true);
    try {
      const result = await signInWithEmail(email, password);
      if (!result.success) {
        setBanner({
          type: "error",
          message: getFriendlyFirebaseError(result.error),
          isUnverified: false,
        });
        return;
      }

      if (result.user.emailVerified) {
        await signOutUser();
        setBanner({
          type: "success",
          message: "Your email is already verified. Please sign in again.",
          isUnverified: false,
        });
        return;
      }

      const sendResult = await sendVerificationEmail(result.user);
      await signOutUser();

      if (sendResult.success) {
        setBanner({
          type: "success",
          message: "Verification email sent! Please check your inbox.",
          isUnverified: false,
        });
      } else {
        setBanner({
          type: "error",
          message:
            getFriendlyFirebaseError(sendResult.error) ||
            "Could not resend verification email. Please try again.",
          isUnverified: false,
        });
      }
    } catch (err) {
      await signOutUser();
      setBanner({
        type: "error",
        message:
          getFriendlyFirebaseError(err) ||
          "Could not resend verification email. Please try again.",
        isUnverified: false,
      });
    } finally {
      setIsResending(false);
    }
  };

  // ---------- Submit ----------
  const handleLogin = async () => {
    if (isBusy) return;

    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError });
      setBanner({ type: null, message: "" });
      return;
    }

    setErrors({ email: "", password: "" });
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const result = await signInWithEmail(email, password);

      if (!result.success) {
        const friendly = getFriendlyFirebaseError(result.error);
        const field = getFirebaseErrorField(result.error);

        if (field) {
          setErrors((prev) => ({ ...prev, [field]: friendly }));
        } else {
          setBanner({ type: "error", message: friendly });
        }
        return;
      }

      if (!result.user.emailVerified) {
        await signOutUser();
        setBanner({
          type: "error",
          message:
            "Your email is not verified yet. Please check your inbox and click the verification link.",
          isUnverified: true,
        });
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
      setBanner({
        type: "error",
        message:
          getFriendlyFirebaseError(err) ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    navigation?.navigate("ForgotPasswordScreen");
  };

  const handleSignup = () => {
    navigation?.navigate("SignUpScreen");
  };

  return {
    email,
    password,
    isLoading,
    errors,
    banner,
    isResending,
    toast,
    passwordInputRef,
    isBusy,
    isGoogleLoading,
    handleEmailChange,
    handlePasswordChange,
    handleResendVerification,
    handleLogin,
    handleForgotPassword,
    handleSignup,
    handleGoogleSignIn,
    showComingSoon,
    handleClearBanner,
    hideToast,
  };
};

export default useLoginScreen;
