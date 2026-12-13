import { useCallback, useEffect, useRef, useState } from "react";

import { useTheme } from "../../../Theme";
import useGoogleSignInFlow from "../../../Common/Hooks/useGoogleSignInFlow";
import {
  signUpWithEmail,
  sendVerificationEmail,
  deleteAuthUser,
  signOutUser,
} from "../../../Config/authService";
import {
  getFriendlyFirebaseError,
  getFirebaseErrorField,
} from "../../../Config/firebaseErrors";
import apiClient, { getDisplayMessage } from "../../../Config/apiClient";
import { API_ENDPOINTS } from "../../../Config/ApiEndpoint";
import { validateEmail } from "../../Utils/validators";

const validateFullName = (value) => {
  if (!value.trim()) return "Full name is required";
  if (value.trim().length <= 2)
    return "Name must be greater than 2 characters";
  if (!/^[a-zA-Z\s'-]+$/.test(value.trim()))
    return "Name can only contain letters, spaces, hyphens, and apostrophes";
  return "";
};

const validatePassword = (value) => {
  if (!value) return "Password is required";
  if (value.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(value)) return "Add at least one uppercase letter";
  if (!/[0-9]/.test(value)) return "Add at least one number";
  return "";
};

const useSignupScreen = ({ navigation } = {}) => {
  const { colors } = useTheme();

  // ---------- Form state ----------
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    password: "",
    terms: "",
  });

  // ---------- Feedback & toast state ----------
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [toast, setToast] = useState({ visible: false, message: "" });

  const redirectTimerRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleGoogleError = useCallback((message) => {
    setBanner({ type: "error", message });
  }, []);

  const handleClearBanner = useCallback(() => {
    setBanner({ type: null, message: "" });
  }, []);

  const { handleGoogleSignIn, isGoogleLoading } = useGoogleSignInFlow({
    navigation,
    onError: handleGoogleError,
    onClearError: handleClearBanner,
  });

  const isBusy = isLoading || isGoogleLoading;

  const showComingSoon = (provider) => {
    setToast({ visible: true, message: `${provider} sign-in is coming soon` });
  };

  const hideToast = useCallback(() => {
    setToast({ visible: false, message: "" });
  }, []);

  // ---------- Password strength ----------
  const getPasswordStrength = (value) => {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    if (score <= 1) return { label: "Weak", level: 1, color: colors.error };
    if (score === 2) return { label: "Fair", level: 2, color: colors.warning };
    if (score === 3) return { label: "Good", level: 3, color: colors.info };
    return { label: "Strong", level: 4, color: colors.primary };
  };

  const passwordStrength = password ? getPasswordStrength(password) : null;

  // ---------- Field change handlers ----------
  const clearFieldError = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (banner.type) setBanner({ type: null, message: "" });
  };

  const handleFullNameChange = (value) => {
    setFullName(value);
    clearFieldError("fullName");
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    clearFieldError("email");
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    clearFieldError("password");
  };

  const handleTermsToggle = () => {
    setAgreeToTerms((prev) => !prev);
    if (errors.terms) setErrors((prev) => ({ ...prev, terms: "" }));
  };

  // ---------- Submit ----------
  const handleSignUp = async () => {
    if (isBusy) return;

    const nameError = validateFullName(fullName);
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    const termsError = agreeToTerms
      ? ""
      : "You must accept the Terms to continue";

    if (nameError || emailError || passwordError || termsError) {
      setErrors({
        fullName: nameError,
        email: emailError,
        password: passwordError,
        terms: termsError,
      });
      setBanner({ type: null, message: "" });
      return;
    }

    setErrors({
      fullName: "",
      email: "",
      password: "",
      terms: "",
    });
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    let firebaseResult;
    try {
      firebaseResult = await signUpWithEmail(email, password, fullName);
    } catch (err) {
      setIsLoading(false);
      setBanner({
        type: "error",
        message:
          getFriendlyFirebaseError(err) ||
          "Something went wrong. Please try again.",
      });
      return;
    }

    if (!firebaseResult.success) {
      const friendly = getFriendlyFirebaseError(firebaseResult.error);
      const field = getFirebaseErrorField(firebaseResult.error);

      if (field) {
        setErrors((prev) => ({ ...prev, [field]: friendly }));
      } else {
        setBanner({ type: "error", message: friendly });
      }
      setIsLoading(false);
      return;
    }

    const apiResult = await apiClient.post(API_ENDPOINTS.USER.ADD_CREDENTIALS, {
      fullName: fullName.trim(),
    });

    if (!apiResult.success) {
      if (apiResult.status !== 409) {
        await deleteAuthUser(firebaseResult.user);
      }
      await signOutUser();
      setIsLoading(false);

      let fallback = "Could not save your account. Please try again.";

      if (apiResult.status === 409) {
        fallback =
          "An account with this email already exists in our records. Please sign in instead.";
      } else if (apiResult.status === 401) {
        fallback =
          "Authentication failed while saving your account. Please try signing up again.";
      }

      setBanner({
        type: "error",
        message: getDisplayMessage(apiResult, fallback),
      });
      return;
    }

    await sendVerificationEmail(firebaseResult.user);
    await signOutUser();
    setIsLoading(false);

    setBanner({
      type: "success",
      message:
        "Account created! A verification email has been sent. Please check your inbox.",
    });

    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
    }
    redirectTimerRef.current = setTimeout(() => {
      navigation?.navigate("LoginScreen");
    }, 45000);
  };

  const handleLoginRedirect = () => {
    if (redirectTimerRef.current) {
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    navigation?.navigate("LoginScreen");
  };

  return {
    fullName,
    email,
    password,
    agreeToTerms,
    isLoading,
    errors,
    banner,
    toast,
    emailInputRef,
    passwordInputRef,
    isBusy,
    isGoogleLoading,
    passwordStrength,
    handleFullNameChange,
    handleEmailChange,
    handlePasswordChange,
    handleTermsToggle,
    handleSignUp,
    handleLoginRedirect,
    handleGoogleSignIn,
    showComingSoon,
    handleClearBanner,
    hideToast,
  };
};

export default useSignupScreen;
