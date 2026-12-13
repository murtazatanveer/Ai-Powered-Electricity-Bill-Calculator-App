import { useEffect, useRef, useState } from "react";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import useErrorPopup from "../../Common/Hooks/useErrorPopup";
import { auth } from "../../Config/FirebaseConfig";
import {
  billDataStorageKey,
  invalidateBillDataCache,
  readCachedEntry,
  writeBillDataCache,
} from "../../Common/Utils/cacheStorage";
import { validateBillImage, imageToFormPart } from "../Utils/validateBillImage";

const useBillDataScreen = ({ navigation, route } = {}) => {
  // Opened by the global 403 handler when a year has passed: Continue must
  // send ?oneYearPassed=true. Normal flows omit it (server defaults to false).
  const oneYearPassed = route?.params?.oneYearPassed === true;
  const notice = route?.params?.notice || "";

  // ---------- Selections ----------
  const [selectedDisco, setSelectedDisco] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedPhase, setSelectedPhase] = useState(null);
  const [billImage, setBillImage] = useState(null);

  // ---------- UI state ----------
  const [errors, setErrors] = useState({
    disco: "",
    status: "",
    phase: "",
    image: "",
  });
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);

  // ---------- Mount-time existence check ----------
  const [isCheckingExistence, setIsCheckingExistence] = useState(true);
  const [cycleExpiredMessage] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  // ---------- Error popup (backend errors only) ----------
  const { errorPopup, showError: showErrorPopup, closeErrorPopup } =
    useErrorPopup();

  // ---------- On mount: check if bill data already exists ----------
  useEffect(() => {
    if (oneYearPassed) {
      setIsCheckingExistence(false);
      return undefined;
    }

    let isMounted = true;

    const checkBillDataExistence = async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (uid) {
          const cached = await readCachedEntry(billDataStorageKey(uid));
          if (cached?.data) {
            if (!isMounted) return;
            if (navigation?.replace) {
              navigation.replace("MainTabs", {
                screen: "DashboardScreen",
                params: { billData: cached.data },
              });
            } else {
              navigation?.navigate?.("MainTabs", {
                screen: "DashboardScreen",
                params: { billData: cached.data },
              });
            }
            return;
          }
        }

        const result = await apiClient.get(API_ENDPOINTS.BILL.GET_BILL_DATA);

        if (!isMounted) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        // Billing cycle expired: the global 403 handler navigates away.
        if (result.status === 403 && typeof result.oneYearPassed === "boolean") {
          return;
        }

        const hasBillData = result.success && result.status === 200;

        if (hasBillData) {
          if (result.data) {
            await writeBillDataCache(result.data);
          }
          if (!isMounted) return;
          if (navigation?.replace) {
            navigation.replace("MainTabs", {
              screen: "DashboardScreen",
              params: { billData: result.data },
            });
          } else {
            navigation?.navigate?.("MainTabs", {
              screen: "DashboardScreen",
              params: { billData: result.data },
            });
          }
          return;
        }

        setIsCheckingExistence(false);
      } catch {
        if (!isMounted) return;
        setIsCheckingExistence(false);
      }
    };

    checkBillDataExistence();

    return () => {
      isMounted = false;
    };
  }, [navigation, oneYearPassed]);

  // ---------- Clear helpers ----------
  const clearError = (field) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));

  const clearBanner = () =>
    setBanner((prev) => (prev.type ? { type: null, message: "" } : prev));

  const hideBanner = () => setBanner({ type: null, message: "" });

  // ---------- Handlers ----------
  const handleSelectDisco = (disco) => {
    setSelectedDisco(disco);
    clearError("disco");
    clearBanner();
  };

  const handleSelectStatus = (status) => {
    setSelectedStatus(status);
    clearError("status");
    clearBanner();
  };

  const handleSelectPhase = (phase) => {
    setSelectedPhase(phase);
    clearError("phase");
    clearBanner();
  };

  const handlePickImage = (image) => {
    setBillImage(image);
    clearError("image");
    clearBanner();
  };

  const handleRemoveImage = () => {
    setBillImage(null);
  };

  // ---------- Validation ----------
  const validate = () => {
    const next = { disco: "", status: "", phase: "", image: "" };
    if (!selectedDisco) next.disco = "Please select your DISCO";
    if (!selectedStatus) next.status = "Please select your bill status";
    if (!selectedPhase) next.phase = "Please select your meter phase";
    if (!billImage) next.image = "Please upload a bill image to continue";
    return next;
  };

  // ---------- Submit ----------
  const handleContinue = async () => {
    const nextErrors = validate();
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      setBanner({
        type: "error",
        message: "Please complete all required fields.",
      });
      return;
    }

    const imageCheck = validateBillImage(billImage);
    if (!imageCheck.valid) {
      setErrors((prev) => ({ ...prev, image: imageCheck.message }));
      setBanner({ type: "error", message: imageCheck.message });
      return;
    }

    setErrors({ disco: "", status: "", phase: "", image: "" });
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const formData = new FormData();
      formData.append("disco", selectedDisco);
      formData.append("status", selectedStatus);
      formData.append("meterPhase", selectedPhase);

      const filePart = await imageToFormPart(billImage);
      formData.append("billImage", filePart);

      const result = await apiClient.postForm(
        oneYearPassed
          ? `${API_ENDPOINTS.BILL.BILL_DATA}?oneYearPassed=true`
          : API_ENDPOINTS.BILL.BILL_DATA,
        formData,
      );

      setIsLoading(false);

      // Billing cycle expired: the global 403 handler navigates away.
      if (result.status === 403 && typeof result.oneYearPassed === "boolean") {
        return;
      }

      if (!result.success) {
        let fallback = "Something went wrong. Please try again.";

        if (result.status === 401) {
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 413) {
          fallback =
            "Image is too large for the server. Please choose a smaller file.";
        } else if (result.status === 415) {
          fallback = "Unsupported image format. Please try PNG or JPG.";
        }

        showErrorPopup("Request Failed", getDisplayMessage(result, fallback));
        return;
      }

      await invalidateBillDataCache();

      setBanner({
        type: "success",
        message: "Bill data saved successfully.",
      });

      redirectTimerRef.current = setTimeout(() => {
        if (navigation?.replace) {
          navigation.replace("MainTabs", { screen: "DashboardScreen" });
        } else {
          navigation?.navigate?.("MainTabs", { screen: "DashboardScreen" });
        }
      }, 1200);
    } catch {
      setIsLoading(false);
      showErrorPopup(
        "Unexpected Error",
        "Something went wrong. Please try again.",
      );
    }
  };

  return {
    oneYearPassed,
    notice,
    selectedDisco,
    selectedStatus,
    selectedPhase,
    billImage,
    errors,
    banner,
    isLoading,
    isCheckingExistence,
    cycleExpiredMessage,
    errorPopup,
    handleSelectDisco,
    handleSelectStatus,
    handleSelectPhase,
    handlePickImage,
    handleRemoveImage,
    handleContinue,
    hideBanner,
    closeErrorPopup,
  };
};

export default useBillDataScreen;
