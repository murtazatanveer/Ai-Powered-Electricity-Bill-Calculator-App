import { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Platform } from "react-native";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";

const useSingleReadingScreen = ({ navigation, route } = {}) => {
  const readingDocId = route?.params?.readingDocId ?? null;

  const [reading, setReading] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const sectionsOpacity = useRef(new Animated.Value(0)).current;

  const fetchReading = useCallback(
    async (activeRef = { current: true }) => {
      if (!readingDocId) {
        setIsLoading(false);
        setLoadError("No reading reference was provided.");
        return;
      }

      setIsLoading(true);
      setLoadError("");

      try {
        const result = await apiClient.get(
          API_ENDPOINTS.READINGS.GET_BY_ID(readingDocId),
        );

        if (!activeRef.current) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        if (result.success && result.status === 200 && result.data) {
          setReading(result.data);
        } else {
          setLoadError(
            getDisplayMessage(
              result,
              "Could not load this reading. Please try again.",
            ),
          );
        }
      } catch {
        if (!activeRef.current) return;
        setLoadError("Could not load this reading. Please try again.");
      } finally {
        if (activeRef.current) setIsLoading(false);
      }
    },
    [readingDocId],
  );

  useEffect(() => {
    const activeRef = { current: true };
    fetchReading(activeRef);
    return () => {
      activeRef.current = false;
    };
  }, [fetchReading]);

  const handleRetry = useCallback(() => {
    fetchReading({ current: true });
  }, [fetchReading]);

  useEffect(() => {
    if (!reading) return;

    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: Platform.OS !== "web",
      }),
      Animated.timing(sectionsOpacity, {
        toValue: 1,
        duration: 280,
        useNativeDriver: Platform.OS !== "web",
      }),
    ]).start();
  }, [reading, headerOpacity, sectionsOpacity]);

  const handleBack = useCallback(() => {
    if (navigation?.goBack) navigation.goBack();
    else navigation?.navigate?.("MainTabs", { screen: "ReadingsScreen" });
  }, [navigation]);

  return {
    readingDocId,
    reading,
    isLoading,
    loadError,
    headerOpacity,
    sectionsOpacity,
    handleRetry,
    handleBack,
  };
};

export default useSingleReadingScreen;
