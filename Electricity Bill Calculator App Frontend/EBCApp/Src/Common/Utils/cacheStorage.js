import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "../../Config/FirebaseConfig";
import { queryClient } from "./queryClient";

export const BILL_DATA_TTL_MS = 3 * 60 * 60 * 1000; // 3 hours
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000; // Asia/Karachi (UTC+5, no DST)
const BILL_DATA_KEY_PREFIX = "ebc:cache:billData:";

export const TARIFF_RATES_STORAGE_KEY = "ebc:cache:tariffRates";

export const QUERY_KEYS = {
  billData: (uid) => ["billData", uid || "anonymous"],
  tariffRates: ["tariffRates"],
};

export const billDataStorageKey = (uid) =>
  `${BILL_DATA_KEY_PREFIX}${uid || "anonymous"}`;

/**
 * Returns the UTC epoch timestamp (ms) of the next upcoming 03:00:00.000 AM
 * in Pakistan Standard Time (Asia/Karachi, UTC+5), matching the backend's
 * daily tariff refresh schedule.
 */
export const getNext3amPktMs = (nowMs = Date.now()) => {
  const pktNow = new Date(nowMs + PKT_OFFSET_MS);
  const year = pktNow.getUTCFullYear();
  const month = pktNow.getUTCMonth();
  const day = pktNow.getUTCDate();

  let targetPktMs = Date.UTC(year, month, day, 3, 0, 0, 0);
  if (pktNow.getTime() >= targetPktMs) {
    targetPktMs = Date.UTC(year, month, day + 1, 3, 0, 0, 0);
  }
  return targetPktMs - PKT_OFFSET_MS;
};

export const readCachedEntry = async (storageKey) => {
  try {
    const raw = await AsyncStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.expiresAt !== "number" ||
      Date.now() >= parsed.expiresAt ||
      parsed.data == null
    ) {
      await AsyncStorage.removeItem(storageKey);
      return null;
    }
    return parsed;
  } catch {
    try {
      await AsyncStorage.removeItem(storageKey);
    } catch {
      // Ignore storage cleanup errors
    }
    return null;
  }
};

export const writeCachedEntry = async (storageKey, data, expiresAt) => {
  if (data == null) return;
  try {
    await AsyncStorage.setItem(
      storageKey,
      JSON.stringify({ data, expiresAt }),
    );
  } catch {
    // Fail-open on AsyncStorage write errors
  }
};

export const writeBillDataCache = async (data, uid = auth.currentUser?.uid) => {
  if (!uid || data == null) return;
  const expiresAt = Date.now() + BILL_DATA_TTL_MS;
  await writeCachedEntry(billDataStorageKey(uid), data, expiresAt);
  queryClient.setQueryData(QUERY_KEYS.billData(uid), data);
};

export const invalidateBillDataCache = async (uid = auth.currentUser?.uid) => {
  if (uid) {
    try {
      await AsyncStorage.removeItem(billDataStorageKey(uid));
    } catch {
      // Ignore storage errors
    }
    queryClient.removeQueries({ queryKey: QUERY_KEYS.billData(uid) });
  } else {
    queryClient.removeQueries({ queryKey: ["billData"] });
  }
};

export const clearAllUserBillDataCaches = async (uid) => {
  queryClient.removeQueries({ queryKey: ["billData"] });
  try {
    if (uid) {
      await AsyncStorage.removeItem(billDataStorageKey(uid));
    }
    const allKeys = await AsyncStorage.getAllKeys();
    const userKeys = allKeys.filter((k) => k.startsWith(BILL_DATA_KEY_PREFIX));
    if (userKeys.length > 0) {
      await AsyncStorage.multiRemove(userKeys);
    }
  } catch {
    // Ignore storage cleanup errors
  }
};
