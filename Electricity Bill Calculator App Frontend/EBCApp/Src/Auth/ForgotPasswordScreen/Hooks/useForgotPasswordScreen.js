import { useEffect, useRef, useState } from "react";
import { Animated, Platform } from "react-native";

import { sendResetEmail } from "../../../Config/authService";
import { getFriendlyFirebaseError } from "../../../Config/firebaseErrors";
import apiClient, {
  getDisplayMessage,
  NETWORK_ERROR_MESSAGE,
} from "../../../Config/apiClient";
import { API_ENDPOINTS } from "../../../Config/ApiEndpoint";
import { validateEmail } from "../../Utils/validators";

const useForgotPasswordScreen = ({ navigation } = {}) => {
  // ---------- Form state ----------
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  // ---------- Banner state ----------
  const [banner, setBanner] = useState({ type: null, message: "" });

  // ---------- Header fade-in ----------
  const headerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerOpacity, {
      toValue: 1,
      duration: 280,
      useNativeDriver: Platform.OS !== "web",
    }).start();
  }, [headerOpacity]);

  const handleEmailChange = (value) => {
    setEmail(value);
    if (emailError) setEmailError("");
    if (banner.type) setBanner({ type: null, message: "" });
  };

  const handleClearBanner = () => {
    setBanner({ type: null, message: "" });
  };

  // ---------- Submit ----------
  const handleSendReset = async () => {
    const localError = validateEmail(email);
    if (localError) {
      setEmailError(localError);
      setBanner({ type: "error", message: localError });
      return;
    }

    setEmailError("");
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const check = await apiClient.get(
        API_ENDPOINTS.USER.CHECK_EMAIL(email.trim()),
      );

      if (check.status === 0) {
        setIsLoading(false);
        setBanner({ type: "error", message: NETWORK_ERROR_MESSAGE });
        return;
      }

      if (check.status === 500) {
        setIsLoading(false);
        setBanner({
          type: "error",
          message: getDisplayMessage(
            check,
            "Something went wrong on our end. Please try again.",
          ),
        });
        return;
      }

      if (check.status === 404) {
        setIsLoading(false);
        setEmailError("No account found with this email");
        setBanner({
          type: "error",
          message: getDisplayMessage(
            check,
            "No account found with this email. Please sign up first.",
          ),
        });
        return;
      }

      if (!check.success || check.status !== 200) {
        setIsLoading(false);
        setBanner({
          type: "error",
          message: getDisplayMessage(check, "Could not verify your email."),
        });
        return;
      }

      const result = await sendResetEmail(email);

      if (!result.success) {
        setIsLoading(false);
        setBanner({
          type: "error",
          message: getFriendlyFirebaseError(result.error),
        });
        return;
      }

      setIsSent(true);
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

  const handleBack = () => {
    if (navigation?.goBack) navigation.goBack();
    else navigation?.navigate?.("LoginScreen");
  };

  return {
    email,
    emailError,
    isLoading,
    isSent,
    banner,
    headerOpacity,
    handleEmailChange,
    handleSendReset,
    handleBack,
    handleClearBanner,
  };
};

export default useForgotPasswordScreen;
