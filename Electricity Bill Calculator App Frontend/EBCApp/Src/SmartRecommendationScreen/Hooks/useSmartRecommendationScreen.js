import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import useErrorPopup from "../../Common/Hooks/useErrorPopup";

const useSmartRecommendationScreen = () => {
  const [recommendation, setRecommendation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const hasLoadedOnceRef = useRef(false);

  const [typedHeadline, setTypedHeadline] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);

  const { errorPopup, showError: showErrorPopup, closeErrorPopup } =
    useErrorPopup();

  const fetchRecommendation = useCallback(
    async (activeRef = { current: true }) => {
      if (!hasLoadedOnceRef.current) {
        setIsLoading(true);
      }
      setLoadError("");

      try {
        const result = await apiClient.get(API_ENDPOINTS.RECOMMENDATION.GET);

        if (!activeRef.current) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        if (result.success && result.status === 200 && result.data) {
          setRecommendation(result.data);
          hasLoadedOnceRef.current = true;
        } else if (result.status === 404) {
          setRecommendation(null);
          setLoadError(
            getDisplayMessage(
              result,
              "No intermediate reading found for this cycle.",
            ),
          );
        } else {
          showErrorPopup(
            "Request Failed",
            getDisplayMessage(
              result,
              "Could not generate recommendations. Please try again.",
            ),
          );
        }
      } catch {
        if (!activeRef.current) return;
        showErrorPopup(
          "Unexpected Error",
          "Something went wrong. Please try again.",
        );
      } finally {
        if (activeRef.current) setIsLoading(false);
      }
    },
    [showErrorPopup],
  );

  useFocusEffect(
    useCallback(() => {
      const activeRef = { current: true };
      fetchRecommendation(activeRef);
      return () => {
        activeRef.current = false;
      };
    }, [fetchRecommendation]),
  );

  // ---------- Typewriter animation with blinking vertical cursor ----------
  const rawHeadline = recommendation?.headline || "";

  useEffect(() => {
    if (!rawHeadline) {
      setTypedHeadline("");
      setIsTyping(false);
      return undefined;
    }

    let active = true;
    let typeInterval = null;
    let blinkInterval = null;

    const startTyping = (reduceMotion) => {
      if (!active) return;

      if (reduceMotion) {
        setTypedHeadline(rawHeadline);
        setIsTyping(false);
        return;
      }

      let index = 0;
      setTypedHeadline("");
      setIsTyping(true);
      setCursorVisible(true);

      blinkInterval = setInterval(() => {
        setCursorVisible((prev) => !prev);
      }, 420);

      typeInterval = setInterval(() => {
        index += 1;
        setTypedHeadline(rawHeadline.slice(0, index));
        if (index >= rawHeadline.length) {
          clearInterval(typeInterval);
          clearInterval(blinkInterval);
          setIsTyping(false);
          setCursorVisible(false);
        }
      }, 26);
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .then(startTyping)
      .catch(() => startTyping(false));

    return () => {
      active = false;
      if (typeInterval) clearInterval(typeInterval);
      if (blinkInterval) clearInterval(blinkInterval);
    };
  }, [rawHeadline]);

  return {
    recommendation,
    isLoading,
    loadError,
    typedHeadline,
    isTyping,
    cursorVisible,
    errorPopup,
    closeErrorPopup,
  };
};

export default useSmartRecommendationScreen;
