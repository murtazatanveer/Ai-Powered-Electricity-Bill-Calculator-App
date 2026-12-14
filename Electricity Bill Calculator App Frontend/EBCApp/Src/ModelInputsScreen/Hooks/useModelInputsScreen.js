import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import useErrorPopup from "../../Common/Hooks/useErrorPopup";
import { APPLIANCE_FIELDS } from "../Data/applianceFields";

const mapResponseToSelections = (data) => {
  if (!data || typeof data !== "object") return {};
  const mapped = {};
  for (const field of APPLIANCE_FIELDS) {
    const rawValue = data[field.key];
    if (rawValue === undefined || rawValue === null) continue;
    const match = field.options.find(
      (opt) =>
        opt.value === rawValue ||
        String(opt.value).toLowerCase() === String(rawValue).toLowerCase(),
    );
    if (match) mapped[field.key] = match;
  }
  return mapped;
};

const useModelInputsScreen = ({ navigation, route } = {}) => {
  const requestedMode = route?.params?.mode || "create";
  const triggerAt = route?.params?.triggerAt || 0;

  const [activeMode, setActiveMode] = useState(requestedMode);
  const [isFetchingExisting, setIsFetchingExisting] = useState(
    requestedMode === "update",
  );
  const [isNotFound, setIsNotFound] = useState(false);

  const [selections, setSelections] = useState({});
  const [banner, setBanner] = useState({ type: null, message: "" });
  const [isLoading, setIsLoading] = useState(false);
  const { errorPopup, showError, closeErrorPopup } = useErrorPopup();

  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setBanner({ type: null, message: "" });

      if (requestedMode !== "update") {
        setActiveMode("create");
        setIsNotFound(false);
        setIsFetchingExisting(false);
        setSelections({});
        return () => {
          isActive = false;
        };
      }

      setActiveMode("update");
      setIsNotFound(false);
      setIsFetchingExisting(true);

      (async () => {
        try {
          const result = await apiClient.get(API_ENDPOINTS.MODEL_INPUT.GET);
          if (!isActive) return;

          if (result.status === 404) {
            setIsNotFound(true);
            setSelections({});
            return;
          }

          if (result.success && result.data) {
            setSelections(mapResponseToSelections(result.data));
            setIsNotFound(false);
            return;
          }

          showError(
            "Could Not Load Details",
            getDisplayMessage(
              result,
              "Unable to load your saved home appliance details right now.",
            ),
          );
        } catch {
          if (!isActive) return;
          showError(
            "Network Error",
            "Unable to load your saved home appliance details.",
          );
        } finally {
          if (isActive) setIsFetchingExisting(false);
        }
      })();

      return () => {
        isActive = false;
      };
    }, [requestedMode, triggerAt, showError]),
  );

  const totalFields = APPLIANCE_FIELDS.length;
  const completedCount = APPLIANCE_FIELDS.reduce(
    (count, field) => (selections[field.key] ? count + 1 : count),
    0,
  );
  const allCompleted = completedCount === totalFields;

  const handleSelect = (fieldKey, option) => {
    setSelections((prev) => ({ ...prev, [fieldKey]: option }));
    if (banner.type) setBanner({ type: null, message: "" });
  };

  const handleStartAddFromNotFound = () => {
    setIsNotFound(false);
    setActiveMode("create");
    setSelections({});
    setBanner({ type: null, message: "" });
  };

  const handleSubmit = async () => {
    if (!allCompleted || isLoading) return;

    const payload = {};
    for (const field of APPLIANCE_FIELDS) {
      payload[field.key] = selections[field.key].value;
    }

    const isUpdate = activeMode === "update";
    setIsLoading(true);
    setBanner({ type: null, message: "" });

    try {
      const result = isUpdate
        ? await apiClient.put(API_ENDPOINTS.MODEL_INPUT.UPDATE, payload)
        : await apiClient.post(API_ENDPOINTS.MODEL_INPUT.SET, payload);

      setIsLoading(false);

      if (!result.success) {
        let title = isUpdate
          ? "Could Not Update Details"
          : "Could Not Save Details";
        let fallback = "Something went wrong. Please try again.";

        if (result.status === 401) {
          title = "Session Expired";
          fallback = "Your session has expired. Please sign in again.";
        } else if (result.status === 409) {
          title = "Already Saved";
          fallback = "Your home appliance details are already saved.";
        } else if (result.status === 422) {
          title = "Invalid Details";
          fallback = "Please review your selections and try again.";
        } else if (result.status === 0) {
          title = "Network Error";
        }

        showError(title, getDisplayMessage(result, fallback));
        return;
      }

      navigation?.navigate?.("BillPredictionScreen", {
        refreshAt: Date.now(),
      });
    } catch {
      setIsLoading(false);
      showError("Unexpected Error", "Something went wrong. Please try again.");
    }
  };

  const submitLabel =
    activeMode === "update"
      ? "Update Home Appliances"
      : "Add Home Appliances";

  return {
    isFetchingExisting,
    isNotFound,
    selections,
    banner,
    setBanner,
    isLoading,
    errorPopup,
    closeErrorPopup,
    completedCount,
    totalFields,
    allCompleted,
    submitLabel,
    handleSelect,
    handleStartAddFromNotFound,
    handleSubmit,
  };
};

export default useModelInputsScreen;
