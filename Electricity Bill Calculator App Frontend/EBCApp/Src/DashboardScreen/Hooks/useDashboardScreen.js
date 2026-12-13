import { useEffect, useState } from "react";

import useBillDataQuery from "../../Common/Hooks/useBillDataQuery";
import { writeBillDataCache } from "../../Common/Utils/cacheStorage";

const useDashboardScreen = ({ route } = {}) => {
  const passedBillData = route?.params?.billData ?? null;

  const {
    data: billData = null,
    isLoading: isQueryLoading,
    error: queryError,
    forceRefresh,
  } = useBillDataQuery({ initialData: passedBillData });

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [manualError, setManualError] = useState("");
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const [isRibbonDragging, setIsRibbonDragging] = useState(false);

  // Persist route-passed billData (e.g. immediately after BillDataScreen save)
  useEffect(() => {
    if (passedBillData) {
      writeBillDataCache(passedBillData);
    }
  }, [passedBillData]);

  const billingHistory = billData?.billingHistory || [];
  const safeSelectedIndex =
    billingHistory.length > 0
      ? Math.min(selectedMonthIndex, billingHistory.length - 1)
      : 0;
  const selectedEntry = billingHistory[safeSelectedIndex] || null;
  const hasRenderableData = Boolean(billData && billingHistory.length > 0);
  const isLoading = !hasRenderableData && isQueryLoading;
  const loadError =
    manualError ||
    (queryError && !queryError.aborted ? queryError.message : "");

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setManualError("");
    const outcome = await forceRefresh();
    if (!outcome.aborted && outcome.error && !hasRenderableData) {
      setManualError(outcome.error);
    }
    setIsRefreshing(false);
  };

  const handleRetry = async () => {
    setManualError("");
    const outcome = await forceRefresh();
    if (!outcome.aborted && outcome.error) {
      setManualError(outcome.error);
    }
  };

  return {
    billData,
    isLoading,
    isRefreshing,
    loadError,
    selectedMonthIndex,
    setSelectedMonthIndex,
    isRibbonDragging,
    setIsRibbonDragging,
    billingHistory,
    safeSelectedIndex,
    selectedEntry,
    hasRenderableData,
    handleRefresh,
    handleRetry,
  };
};

export default useDashboardScreen;
