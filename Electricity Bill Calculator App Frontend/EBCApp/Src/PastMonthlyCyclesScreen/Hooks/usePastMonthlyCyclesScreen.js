import { useEffect, useRef, useState } from "react";
import { BackHandler } from "react-native";

import {
  validateBillImage,
  imageToFormPart,
} from "../../BillDataScreen/Utils/validateBillImage";
import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import useErrorPopup from "../../Common/Hooks/useErrorPopup";
import { invalidateBillDataCache } from "../../Common/Utils/cacheStorage";

const hasText = (value) => typeof value === "string" && value.trim() !== "";

const usePastMonthlyCyclesScreen = ({ navigation, route } = {}) => {
  const requiredMonths = Array.isArray(route?.params?.requiredMonths)
    ? route.params.requiredMonths
    : [];
  const notice = route?.params?.notice || "";

  const [readings, setReadings] = useState({});
  const [billImage, setBillImage] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [imageError, setImageError] = useState("");
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const { errorPopup, showError, closeErrorPopup } = useErrorPopup();

  const redirectTimerRef = useRef(null);

  const hasManualInput = requiredMonths.some((m) => hasText(readings[m]));
  const hasImage = !!billImage;

  // No back path: swallow the Android hardware back button on this screen.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const hideBanner = () => setBanner({ type: null, message: "" });

  const clearBanner = () =>
    setBanner((prev) => (prev.type ? { type: null, message: "" } : prev));

  const handleChangeReading = (month, text) => {
    setReadings((prev) => ({ ...prev, [month]: text.replace(/[^0-9]/g, "") }));
    setFieldErrors((prev) => (prev[month] ? { ...prev, [month]: "" } : prev));
    clearBanner();
  };

  const handlePickImage = (image) => {
    setBillImage(image);
    setImageError("");
    clearBanner();
  };

  const handleRemoveImage = () => {
    setBillImage(null);
  };

  const validateManual = () => {
    const next = {};
    let previous = null;
    requiredMonths.forEach((month) => {
      const raw = readings[month];
      if (!hasText(raw)) {
        next[month] = `Enter the meter reading for ${month}`;
        return;
      }
      const value = Number(raw);
      if (!Number.isInteger(value) || value < 0) {
        next[month] = "Enter a valid whole number";
        return;
      }
      if (previous !== null && value < previous) {
        next[month] = "Cannot be lower than the previous month's reading";
        return;
      }
      previous = value;
    });
    return next;
  };

  const handleSubmit = async () => {
    if (isLoading) return;

    if (!hasImage && !hasManualInput) {
      setBanner({
        type: "error",
        message:
          "Enter the meter reading for each month or upload your recent bill image.",
      });
      return;
    }

    if (hasImage) {
      const check = validateBillImage(billImage);
      if (!check.valid) {
        setImageError(check.message);
        setBanner({ type: "error", message: check.message });
        return;
      }
    } else {
      const errors = validateManual();
      if (Object.keys(errors).length > 0) {
        setFieldErrors(errors);
        setBanner({
          type: "error",
          message: "Please fix the highlighted fields.",
        });
        return;
      }
    }

    setFieldErrors({});
    setImageError("");
    setBanner({ type: null, message: "" });
    setIsLoading(true);

    try {
      let result;
      if (hasImage) {
        const formData = new FormData();
        formData.append("billImage", await imageToFormPart(billImage));
        result = await apiClient.postForm(
          API_ENDPOINTS.BILL.MONTH_CYCLE_IMAGE,
          formData,
        );
      } else {
        const entries = requiredMonths.map((month) => ({
          month,
          units: Number(readings[month]),
        }));
        result = await apiClient.post(
          API_ENDPOINTS.BILL.MONTH_CYCLE_MANUAL,
          entries,
        );
      }

      setIsLoading(false);

      if (!result.success) {
        // Billing cycle expired for a year: the global 403 handler navigates.
        if (result.status === 403 && typeof result.oneYearPassed === "boolean") {
          return;
        }

        let title = "Request Failed";
        let fallback = "Something went wrong. Please try again.";
        if (result.status === 401) {
          title = "Session Expired";
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 409) {
          title = "Already Up To Date";
        } else if (result.status === 413) {
          fallback =
            "Image is too large for the server. Please choose a smaller file.";
        } else if (result.status === 415) {
          fallback = "Unsupported image format. Please try PNG or JPG.";
        } else if (result.status === 422) {
          title = "Invalid Details";
          fallback = "Please review your entries and try again.";
        } else if (result.status === 0) {
          title = "Network Error";
        }
        showError(title, getDisplayMessage(result, fallback));
        return;
      }

      await invalidateBillDataCache();

      setBanner({
        type: "success",
        message: getDisplayMessage(
          result,
          "Thanks! Your billing history is now up to date.",
        ),
      });

      redirectTimerRef.current = setTimeout(() => {
        navigation?.reset?.({
          index: 0,
          routes: [{ name: "MainTabs", params: { screen: "DashboardScreen" } }],
        });
      }, 1000);
    } catch {
      setIsLoading(false);
      showError("Unexpected Error", "Something went wrong. Please try again.");
    }
  };

  return {
    requiredMonths,
    notice,
    readings,
    billImage,
    fieldErrors,
    imageError,
    banner,
    isLoading,
    errorPopup,
    hasManualInput,
    hasImage,
    handleChangeReading,
    handlePickImage,
    handleRemoveImage,
    handleSubmit,
    hideBanner,
    closeErrorPopup,
  };
};

export default usePastMonthlyCyclesScreen;
