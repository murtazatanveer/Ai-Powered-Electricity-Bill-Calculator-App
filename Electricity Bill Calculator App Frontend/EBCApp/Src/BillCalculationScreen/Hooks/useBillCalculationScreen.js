import { useEffect, useRef, useState } from "react";
import { Animated, Platform } from "react-native";

import { imageToFormPart } from "../../BillDataScreen/Utils/validateBillImage";
import { describeStatusChange } from "../Utils/statusChange";
import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import useErrorPopup from "../../Common/Hooks/useErrorPopup";
import { invalidateBillDataCache } from "../../Common/Utils/cacheStorage";

const INITIAL_STATUS_POPUP = {
  visible: false,
  title: "",
  message: "",
  isDowngrade: false,
  from: "",
  to: "",
};

const sanitizeNonNegativeDecimal = (v) => {
  const cleaned = v.replace(/[^0-9.]/g, "");
  const [intPart, ...rest] = cleaned.split(".");
  return rest.length > 0 ? `${intPart}.${rest.join("")}` : intPart;
};

const useBillCalculationScreen = ({ navigation } = {}) => {
  // ---------- Form state ----------
  const [units, setUnits] = useState("");
  const [fpa, setFpa] = useState("");
  const [qta, setQta] = useState("");
  const [meterImage, setMeterImage] = useState(null);

  const hasManualUnits = units.length > 0;
  const hasImage = !!meterImage;

  const [errors, setErrors] = useState({ units: "", fpa: "", qta: "" });
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [bill, setBill] = useState(null);

  const { errorPopup, showError: showErrorPopup, closeErrorPopup } =
    useErrorPopup();

  const [statusPopup, setStatusPopup] = useState(INITIAL_STATUS_POPUP);

  const closeStatusPopup = () => {
    setStatusPopup(INITIAL_STATUS_POPUP);
  };

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const formTranslateY = useRef(new Animated.Value(16)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.parallel([
        Animated.timing(formTranslateY, {
          toValue: 0,
          duration: 320,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(formOpacity, {
          toValue: 1,
          duration: 320,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    ]).start();
  }, [headerOpacity, formTranslateY, formOpacity]);

  const validate = () => {
    const next = { units: "", fpa: "", qta: "" };

    if (!hasImage && !units.trim())
      next.units = "Enter units or upload a meter image";
    else if (!hasImage) {
      const n = Number(units);
      if (!Number.isFinite(n)) next.units = "Enter a valid number";
      else if (n < 0) next.units = "Units cannot be negative";
      else if (!Number.isInteger(n))
        next.units = "Units must be a whole number";
    }

    if (fpa.trim()) {
      const f = Number(fpa);
      if (Number.isNaN(f)) next.fpa = "Enter a valid number";
      else if (f < 0) next.fpa = "FPA cannot be negative";
    }
    if (qta.trim()) {
      const q = Number(qta);
      if (Number.isNaN(q)) next.qta = "Enter a valid number";
      else if (q < 0) next.qta = "QTA cannot be negative";
    }

    return next;
  };

  const clearField = (field) =>
    setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));

  const clearBanner = () =>
    setBanner((prev) => (prev.type ? { type: null, message: "" } : prev));

  const handleUnitsChange = (v) => {
    setUnits(v.replace(/[^0-9]/g, ""));
    clearField("units");
    clearBanner();
  };

  const handleFpaChange = (v) => {
    setFpa(sanitizeNonNegativeDecimal(v));
    clearField("fpa");
    clearBanner();
  };

  const handleQtaChange = (v) => {
    setQta(sanitizeNonNegativeDecimal(v));
    clearField("qta");
    clearBanner();
  };

  const handleCalculate = async () => {
    const nextErrors = validate();
    const hasErrors = Object.values(nextErrors).some(Boolean);

    if (hasErrors) {
      setErrors(nextErrors);
      setBanner({
        type: "error",
        message: "Please fix the highlighted fields.",
      });
      return;
    }

    setErrors({ units: "", fpa: "", qta: "" });
    setIsLoading(true);
    setBanner({ type: null, message: "" });
    setBill(null);

    try {
      let result;
      if (meterImage) {
        const formData = new FormData();
        formData.append("billImage", await imageToFormPart(meterImage));
        formData.append("FPA", String(Number(fpa) || 0));
        formData.append("QTA", String(Number(qta) || 0));
        result = await apiClient.postForm(
          API_ENDPOINTS.BILL.METER_READING,
          formData,
        );
      } else {
        result = await apiClient.post(API_ENDPOINTS.BILL.CALCULATE, {
          units: Number(units),
          FPA: Number(fpa) || 0,
          QTA: Number(qta) || 0,
        });
      }

      setIsLoading(false);

      if (!result.success) {
        let title = "Request Failed";
        let fallback = "Something went wrong. Please try again.";

        if (result.status === 401) {
          title = "Session Expired";
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 409) {
          title = "Setup Incomplete";
          fallback =
            "Please complete your bill details before calculating a bill.";
        } else if (result.status === 422) {
          title = "Invalid Reading";
          fallback = "The reading you entered is not valid.";
        } else if (result.status === 413) {
          title = "Image Too Large";
          fallback =
            "Image is too large for the server. Please choose a smaller file.";
        } else if (result.status === 415) {
          title = "Unsupported Image";
          fallback = "Unsupported image format. Please try PNG or JPG.";
        } else if (result.status === 500) {
          title = "Server Error";
          fallback = "Something went wrong on the server.";
        } else if (result.status === 0) {
          title = "Network Error";
        }

        showErrorPopup(title, getDisplayMessage(result, fallback));
        if (meterImage) setMeterImage(null);
        return;
      }

      await invalidateBillDataCache();
      setBill(result.data);

      const change = describeStatusChange(
        result.data?.statusUpdated,
        result.data?.previousStatus,
        result.data?.status,
      );

      if (change.changed) {
        setStatusPopup({
          visible: true,
          title: change.title,
          message: change.message,
          isDowngrade: change.isDowngrade,
          from: result.data.previousStatus,
          to: result.data.status,
        });
      }
    } catch {
      setIsLoading(false);
      showErrorPopup(
        "Unexpected Error",
        "Something went wrong. Please try again.",
      );
      if (meterImage) setMeterImage(null);
    }
  };

  const handleImagePick = (image) => {
    setMeterImage(image);
    clearField("units");
    clearBanner();
  };

  const handleImageReject = (message) => {
    showErrorPopup("Invalid Image", message);
  };

  const handleBack = () => {
    if (navigation?.goBack) navigation.goBack();
    else navigation?.navigate?.("MainTabs", { screen: "ReadingsScreen" });
  };

  return {
    units,
    fpa,
    qta,
    meterImage,
    setMeterImage,
    hasManualUnits,
    hasImage,
    errors,
    banner,
    setBanner,
    isLoading,
    bill,
    errorPopup,
    closeErrorPopup,
    statusPopup,
    closeStatusPopup,
    headerOpacity,
    formTranslateY,
    formOpacity,
    handleUnitsChange,
    handleFpaChange,
    handleQtaChange,
    handleCalculate,
    handleImagePick,
    handleImageReject,
    handleBack,
  };
};

export default useBillCalculationScreen;
