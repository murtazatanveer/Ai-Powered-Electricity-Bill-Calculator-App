import { useQuery } from "@tanstack/react-query";

import apiClient, { getDisplayMessage } from "../../Config/apiClient";
import { API_ENDPOINTS } from "../../Config/ApiEndpoint";
import {
  QUERY_KEYS,
  TARIFF_RATES_STORAGE_KEY,
  getNext3amPktMs,
  readCachedEntry,
  writeCachedEntry,
} from "../Utils/cacheStorage";

const fetchTariffRatesFromApi = async () => {
  const result = await apiClient.get(API_ENDPOINTS.TARIFF.GET_RATES);

  if (result.status === 401 || result.status === 422) {
    const err = new Error("ABORTED");
    err.aborted = true;
    throw err;
  }

  if (result.success && result.status === 200 && result.data) {
    await writeCachedEntry(
      TARIFF_RATES_STORAGE_KEY,
      result.data,
      getNext3amPktMs(),
    );
    return result.data;
  }

  throw new Error(
    getDisplayMessage(
      result,
      "Could not load tariff rates. Please try again.",
    ),
  );
};

const useTariffRatesQuery = () => {
  const msUntilNext3am = Math.max(getNext3amPktMs() - Date.now(), 0);

  return useQuery({
    queryKey: QUERY_KEYS.tariffRates,
    staleTime: msUntilNext3am,
    gcTime: msUntilNext3am,
    queryFn: async () => {
      const cached = await readCachedEntry(TARIFF_RATES_STORAGE_KEY);
      if (cached?.data) {
        return cached.data;
      }
      return fetchTariffRatesFromApi();
    },
  });
};

export default useTariffRatesQuery;
