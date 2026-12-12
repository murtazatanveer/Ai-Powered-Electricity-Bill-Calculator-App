// Base URL of the FastAPI backend (configured via .env EXPO_PUBLIC_BACKEND_API_URL).
// In production builds, require an explicit https:// URL rather than cleartext localhost.
const configuredUrl = process.env.EXPO_PUBLIC_BACKEND_API_URL?.trim();
const isDev = typeof __DEV__ !== "undefined" ? __DEV__ : true;

if (!isDev && (!configuredUrl || !configuredUrl.startsWith("https://"))) {
  throw new Error(
    "EXPO_PUBLIC_BACKEND_API_URL must be set to an https:// URL in production builds.",
  );
}

export const apiEndPoint = configuredUrl || "http://127.0.0.1:8000";

// API endpoint paths
export const API_ENDPOINTS = {
  USER: {
    ADD_CREDENTIALS: "/user/add-credentials",
    CHECK_EMAIL: (email) => `/user/${encodeURIComponent(email)}`,
  },
  BILL: {
    BILL_DATA: "/bill-data",
    GET_BILL_DATA: "/bill-data/get-bill-data",
    CALCULATE: "/bill-calculation",
    METER_READING: "/bill-calculation/meter-reading",
    MONTH_CYCLE_MANUAL: "/bill-data/months-cycle-data/manual",
    MONTH_CYCLE_IMAGE: "/bill-data/months-cycle-data/image",
  },
  READINGS: {
    GET_ALL: "/bill-calculation/get-readings",
    GET_BY_ID: (docId) => `/bill-calculation/${docId}`,
    DELETE: (docId) => `/bill-calculation/${docId}`,
  },
  TARIFF: {
    GET_RATES: "/bill-calculation/get-tariffrates",
  },
  RECOMMENDATION: {
    GET: "/smart-recommendation",
  },
  MODEL_INPUT: {
    PREDICT: "/ml-model",
    GET: "/ml-model/get-model-inputs",
    SET: "/ml-model/set-model-input",
    UPDATE: "/ml-model/update-model-input",
  },
};
