import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import useErrorPopup from "../../Common/Hooks/useErrorPopup";

const useBillPredictionScreen = ({ navigation, route } = {}) => {
  const refreshAt = route?.params?.refreshAt || 0;

  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [animationKey, setAnimationKey] = useState(0);
  const { errorPopup, showError, closeErrorPopup } = useErrorPopup();

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      setIsLoading(true);
      setIsRedirecting(false);
      setLoadError("");

      (async () => {
        try {
          const result = await apiClient.get(API_ENDPOINTS.MODEL_INPUT.PREDICT);
          if (!isActive) return;

          if (result.status === 401) {
            return;
          }

          if (result.status === 409) {
            const rawMsg = String(result.message || "").toLowerCase();
            if (rawMsg.includes("model input")) {
              setIsRedirecting(true);
              setPrediction(null);
              navigation?.navigate?.("ModelInputsScreen", {
                mode: "create",
                returnTo: "BillPredictionScreen",
                triggerAt: Date.now(),
              });
              return;
            }
          }

          if (result.success && result.status === 200 && result.data) {
            setPrediction(result.data);
            setAnimationKey((k) => k + 1);
          } else {
            const msg = getDisplayMessage(
              result,
              "Unable to generate your bill prediction right now.",
            );
            setPrediction(null);
            setLoadError(msg);
          }
        } catch {
          if (!isActive) return;
          const msg = "Unable to generate your bill prediction right now.";
          setPrediction(null);
          setLoadError(msg);
          showError("Network Error", msg);
        } finally {
          if (isActive) setIsLoading(false);
        }
      })();

      return () => {
        isActive = false;
      };
    }, [navigation, refreshAt, showError]),
  );

  return {
    prediction,
    isLoading,
    isRedirecting,
    loadError,
    animationKey,
    errorPopup,
    closeErrorPopup,
  };
};

export default useBillPredictionScreen;
