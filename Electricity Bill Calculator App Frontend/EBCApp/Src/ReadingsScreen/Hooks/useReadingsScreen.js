import { useCallback, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";

import apiClient from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import { invalidateBillDataCache } from "../../Common/Utils/cacheStorage";

const PAGE_SIZE = 5;

const useReadingsScreen = ({ navigation } = {}) => {
  // ---------- Paginated data ----------
  const [readings, setReadings] = useState([]);
  const [isLoadingReadings, setIsLoadingReadings] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [liquidTrigger, setLiquidTrigger] = useState(0);
  const hasLoadedOnceRef = useRef(false);
  const isFetchingMoreRef = useRef(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchInitialReadings = useCallback(
    async (isActiveRef = { current: true }) => {
      if (!hasLoadedOnceRef.current) {
        setIsLoadingReadings(true);
      }

      try {
        const result = await apiClient.get(
          `${API_ENDPOINTS.READINGS.GET_ALL}?limit=${PAGE_SIZE}`,
        );

        if (!isActiveRef.current) return;

        if (result.status === 401 || result.status === 422) {
          return;
        }

        if (result.success && Array.isArray(result.data)) {
          setReadings(result.data);
          setHasMore(result.data.length === PAGE_SIZE);
          hasLoadedOnceRef.current = true;
        } else if (result.success && !result.data) {
          setReadings([]);
          setHasMore(false);
          hasLoadedOnceRef.current = true;
        } else if (!hasLoadedOnceRef.current) {
          setReadings([]);
          setHasMore(false);
        }
      } catch {
        if (!isActiveRef.current) return;
        if (!hasLoadedOnceRef.current) {
          setReadings([]);
          setHasMore(false);
        }
      } finally {
        if (isActiveRef.current) setIsLoadingReadings(false);
      }
    },
    [],
  );

  const fetchNextPage = useCallback(async () => {
    if (
      isFetchingMoreRef.current ||
      !hasMore ||
      isLoadingReadings ||
      readings.length === 0
    ) {
      return;
    }

    const lastDocId = readings[readings.length - 1]?.docId;
    if (!lastDocId) return;

    isFetchingMoreRef.current = true;
    setIsLoadingMore(true);

    try {
      const result = await apiClient.get(
        `${API_ENDPOINTS.READINGS.GET_ALL}?limit=${PAGE_SIZE}&lastDocId=${encodeURIComponent(lastDocId)}`,
      );

      if (result.success && Array.isArray(result.data)) {
        const nextItems = result.data;
        setHasMore(nextItems.length === PAGE_SIZE);

        if (nextItems.length > 0) {
          setReadings((prev) => {
            const seen = new Set(prev.map((r) => r.docId));
            const uniqueNext = nextItems.filter((r) => !seen.has(r.docId));
            return uniqueNext.length > 0 ? [...prev, ...uniqueNext] : prev;
          });
        }
      } else {
        setHasMore(false);
      }
    } catch {
      // Stop pagination silently on transient error; user can scroll again
    } finally {
      isFetchingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingReadings, readings]);

  const handleScroll = useCallback(
    (event) => {
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;
      if (contentSize.height <= 0 || layoutMeasurement.height <= 0) return;
      const distanceFromBottom =
        contentSize.height - (contentOffset.y + layoutMeasurement.height);
      if (distanceFromBottom <= 180) {
        fetchNextPage();
      }
    },
    [fetchNextPage],
  );

  useFocusEffect(
    useCallback(() => {
      const activeRef = { current: true };
      fetchInitialReadings(activeRef);
      return () => {
        activeRef.current = false;
      };
    }, [fetchInitialReadings]),
  );

  const latestReadingDocId = readings[0]?.docId ?? null;

  const thisMonthUnits = useMemo(() => {
    if (readings.length === 0) return 0;
    const latestDate = new Date(readings[0].createdAt);
    const latestMonth = latestDate.getMonth();
    const latestYear = latestDate.getFullYear();
    const sameMonth = readings.filter((r) => {
      const d = new Date(r.createdAt);
      return d.getMonth() === latestMonth && d.getFullYear() === latestYear;
    });
    return Math.max(...sameMonth.map((r) => r.consumedUnits ?? 0), 0);
  }, [readings]);

  const latestMonthLabel = useMemo(() => {
    const d = readings.length > 0 ? new Date(readings[0].createdAt) : new Date();
    const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
    return validDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }, [readings]);

  const handleReadingPress = useCallback(
    (reading) => {
      navigation?.navigate("SingleReadingScreen", {
        readingDocId: reading.docId,
      });
    },
    [navigation],
  );

  const handleAddReading = useCallback(() => {
    navigation?.navigate("BillCalculationScreen");
  }, [navigation]);

  const handleDeletePress = useCallback((reading) => {
    setPendingDelete(reading);
  }, []);

  const handleCancelDelete = () => {
    if (isDeleting) return;
    setPendingDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete?.docId) return;

    setIsDeleting(true);

    try {
      const result = await apiClient.delete(
        API_ENDPOINTS.READINGS.DELETE(pendingDelete.docId),
      );

      if (result.success) {
        await invalidateBillDataCache();
        setReadings((prev) =>
          prev.filter((r) => r.docId !== pendingDelete.docId),
        );
        setLiquidTrigger((k) => k + 1);
      }
      setPendingDelete(null);
    } catch {
      setPendingDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    readings,
    isLoadingReadings,
    isLoadingMore,
    liquidTrigger,
    pendingDelete,
    isDeleting,
    latestReadingDocId,
    thisMonthUnits,
    latestMonthLabel,
    fetchNextPage,
    handleScroll,
    handleReadingPress,
    handleAddReading,
    handleDeletePress,
    handleCancelDelete,
    handleConfirmDelete,
  };
};

export default useReadingsScreen;
