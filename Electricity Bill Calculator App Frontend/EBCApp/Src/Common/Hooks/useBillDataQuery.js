import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { auth } from "../../Config/FirebaseConfig";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import {
  BILL_DATA_TTL_MS,
  QUERY_KEYS,
  billDataStorageKey,
  readCachedEntry,
  writeCachedEntry,
} from "../Utils/cacheStorage";

const fetchBillDataFromApi = async (uid) => {
  const result = await apiClient.get(API_ENDPOINTS.BILL.GET_BILL_DATA);

  if (result.status === 401 || result.status === 422) {
    const err = new Error("ABORTED");
    err.aborted = true;
    throw err;
  }

  if (result.success && result.status === 200 && result.data) {
    await writeCachedEntry(
      billDataStorageKey(uid),
      result.data,
      Date.now() + BILL_DATA_TTL_MS,
    );
    return result.data;
  }

  throw new Error(
    getDisplayMessage(
      result,
      "Could not load your bill data. Please try again.",
    ),
  );
};

const useBillDataQuery = ({ initialData = null } = {}) => {
  const queryClient = useQueryClient();
  const uid = auth.currentUser?.uid || null;
  const queryKey = QUERY_KEYS.billData(uid);

  const query = useQuery({
    queryKey,
    enabled: Boolean(uid),
    staleTime: BILL_DATA_TTL_MS,
    gcTime: BILL_DATA_TTL_MS,
    initialData: initialData || undefined,
    queryFn: async () => {
      const cached = await readCachedEntry(billDataStorageKey(uid));
      if (cached?.data) {
        return cached.data;
      }
      return fetchBillDataFromApi(uid);
    },
  });

  const forceRefresh = useCallback(async () => {
    if (!uid) return { aborted: true };
    try {
      const freshData = await fetchBillDataFromApi(uid);
      queryClient.setQueryData(queryKey, freshData);
      return { data: freshData };
    } catch (err) {
      if (err?.aborted) return { aborted: true };
      return {
        error:
          err?.message || "Could not load your bill data. Please try again.",
      };
    }
  }, [uid, queryClient, queryKey]);

  return {
    ...query,
    uid,
    forceRefresh,
  };
};

export default useBillDataQuery;
