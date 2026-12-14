import { Platform } from "react-native";
import { apiEndPoint } from "./ApiEndpoint";
import { auth } from "./FirebaseConfig";

const JSON_TIMEOUT_MS = 15000;
const FORM_TIMEOUT_MS = 45000;

export const NETWORK_ERROR_MESSAGE =
  "Network error. Please check your internet connection and try again later.";

let unauthorizedHandler = null;
let handlingUnauthorized = false;
let billingCycleHandler = null;

/**
 * Register a global callback invoked when ANY request returns a 403 that carries
 * a boolean `oneYearPassed` field (the backend's billing-cycle-expired signal).
 * The callback receives the normalized result (`result.raw.data.requiredMonths`
 * holds the missing months when `oneYearPassed` is false).
 */
export const registerBillingCycleHandler = (handler) => {
  billingCycleHandler = typeof handler === "function" ? handler : null;
};

const notifyBillingCycle = (result) => {
  if (!billingCycleHandler) return;
  try {
    billingCycleHandler(result);
  } catch {
    // Navigation failures must never break the original request.
  }
};

/**
 * Register a global callback invoked when an authenticated request fails with
 * HTTP 401 even after a forced token refresh (e.g. revoked or expired session).
 */
export const registerUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
};

const notifyUnauthorized = () => {
  if (!unauthorizedHandler || handlingUnauthorized) return;
  handlingUnauthorized = true;
  Promise.resolve(unauthorizedHandler()).finally(() => {
    handlingUnauthorized = false;
  });
};

const formatRetryAfter = (seconds) => {
  if (seconds == null) return null;
  if (seconds < 60) {
    return `${seconds} second${seconds === 1 ? "" : "s"}`;
  }
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
};

/**
 * Returns the server's message ONLY when `result.displayUi === true` and
 * `result.message` is a non-empty string. For client-side network failures
 * (`status === 0`), returns `NETWORK_ERROR_MESSAGE`. For HTTP 429 it returns a
 * wait-time message built from the `retry-after` header (or the server message
 * when no header is present). Otherwise returns `fallback`.
 */
/**
 * Maps common HTTP status codes to consistent, user-friendly ErrorPopup titles.
 */
export const getErrorTitle = (status, fallback = "Request Failed") => {
  if (status === 401) return "Session Expired";
  if (status === 409) return "Conflict";
  if (status === 413) return "Image Too Large";
  if (status === 415) return "Unsupported Image";
  if (status === 422) return "Invalid Details";
  if (status === 500) return "Server Error";
  if (status === 0) return "Network Error";
  return fallback;
};

export const getDisplayMessage = (result, fallback) => {
  if (result?.status === 0) {
    return NETWORK_ERROR_MESSAGE;
  }
  if (result?.status === 429) {
    const wait = formatRetryAfter(result.retryAfter);
    if (wait) {
      return `Too many requests. Please try again in ${wait}.`;
    }
    if (
      result?.displayUi === true &&
      typeof result.message === "string" &&
      result.message.trim()
    ) {
      return result.message;
    }
    return "Too many requests. Please wait a moment and try again.";
  }
  if (
    result?.displayUi === true &&
    typeof result.message === "string" &&
    result.message.trim()
  ) {
    return result.message;
  }
  return fallback;
};

const buildUrl = (path) => {
  if (!path) return apiEndPoint;
  if (path.startsWith("http")) return path;
  return `${apiEndPoint}${path.startsWith("/") ? "" : "/"}${path}`;
};

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  let body = null;
  try {
    body = isJson ? await response.json() : await response.text();
  } catch {
    body = null;
  }

  return body;
};

const parseRetryAfter = (response) => {
  const header = response?.headers?.get?.("retry-after");
  if (!header) return null;
  const seconds = Number.parseInt(header, 10);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null;
};

// FastAPI returns `detail` as either a string (HTTPException) or an array
// of validation-error objects (Pydantic 422). Normalize both to a string.
const extractErrorMessage = (parsed, status) => {
  if (!parsed || typeof parsed !== "object") {
    return `Request failed with status ${status}`;
  }

  if (typeof parsed.detail === "string" && parsed.detail.trim()) {
    return parsed.detail;
  }

  if (Array.isArray(parsed.detail) && parsed.detail.length > 0) {
    const first = parsed.detail[0];
    if (first && typeof first === "object" && typeof first.msg === "string") {
      const field =
        Array.isArray(first.loc) && first.loc.length > 0
          ? first.loc[first.loc.length - 1]
          : null;
      return field ? `${field}: ${first.msg}` : first.msg;
    }
    return "Invalid request data.";
  }

  if (typeof parsed.message === "string" && parsed.message.trim()) {
    return parsed.message;
  }

  return `Request failed with status ${status}`;
};

const normalizeResponse = (response, parsed) => {
  const isObject = Boolean(parsed && typeof parsed === "object");
  const displayUi = Boolean(isObject && parsed.displayUi === true);
  const code = isObject && typeof parsed.code === "string" ? parsed.code : null;
  const oneYearPassed =
    isObject && typeof parsed.oneYearPassed === "boolean"
      ? parsed.oneYearPassed
      : null;
  const retryAfter = parseRetryAfter(response);

  if (!response.ok) {
    const message = extractErrorMessage(parsed, response.status);

    return {
      success: false,
      status: response.status,
      message,
      displayUi,
      code,
      oneYearPassed,
      retryAfter,
      data: null,
      raw: parsed,
    };
  }

  const data = isObject ? parsed : { value: parsed };

  return {
    success: true,
    status: response.status,
    message: data.message || "Success",
    displayUi,
    code,
    oneYearPassed,
    retryAfter,
    data: data.data ?? data,
    raw: data,
  };
};

const networkErrorResult = () => ({
  success: false,
  status: 0,
  message: NETWORK_ERROR_MESSAGE,
  displayUi: false,
  code: null,
  oneYearPassed: null,
  retryAfter: null,
  data: null,
  raw: null,
});

// ---------- Fresh token helper ----------
const getFreshToken = async (forceRefresh = false) => {
  try {
    const user = auth?.currentUser;
    if (!user) return null;
    return await user.getIdToken(forceRefresh);
  } catch {
    return null;
  }
};

// ---------- Native FormData upload via XMLHttpRequest ----------
// React Native Android's fetch + AbortController + FormData can fail with
// `TypeError: Network request failed` in OkHttp. XMLHttpRequest sends
// multipart `{ uri, name, type }` parts natively and returns a Response-like
// object so the rest of `executeRequest` works identically across platforms.
const sendFormWithXHR = (url, { method, headers, body, timeoutMs }) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader("Accept", "application/json");

    if (headers && typeof headers === "object") {
      Object.entries(headers).forEach(([key, value]) => {
        if (
          value != null &&
          key.toLowerCase() !== "content-type"
        ) {
          xhr.setRequestHeader(key, String(value));
        }
      });
    }

    xhr.onload = () => {
      const responseText = typeof xhr.responseText === "string" ? xhr.responseText : "";
      const status = xhr.status;
      resolve({
        ok: status >= 200 && status < 300,
        status,
        headers: {
          get: (name) => xhr.getResponseHeader(name),
        },
        text: async () => responseText,
        json: async () => JSON.parse(responseText),
      });
    };

    xhr.onerror = () => reject(new Error("XHR network error"));
    xhr.ontimeout = () => reject(new Error("XHR request timed out"));
    xhr.onabort = () => reject(new Error("XHR request aborted"));

    xhr.send(body);
  });

// ---------- Fetch with AbortController timeout ----------
const fetchWithTimeout = async (url, options, timeoutMs, isForm = false) => {
  if (isForm && Platform.OS !== "web") {
    return sendFormWithXHR(url, {
      method: options.method,
      headers: options.headers,
      body: options.body,
      timeoutMs,
    });
  }

  if (typeof AbortController === "undefined") {
    return fetch(url, options);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
};

// ---------- Shared request executor with 401 refresh-retry ----------
const executeRequest = async ({
  method,
  path,
  body,
  isForm = false,
  extraHeaders = {},
  timeoutMs,
}) => {
  const url = buildUrl(path);
  const isBackendUrl = url.startsWith(apiEndPoint);
  const token = isBackendUrl ? await getFreshToken(false) : null;

  const buildHeaders = (authTokenValue) => {
    const headers = isForm
      ? { ...extraHeaders }
      : { "Content-Type": "application/json", ...extraHeaders };
    if (isBackendUrl && authTokenValue) {
      headers.authToken = `Bearer_${authTokenValue}`;
    }
    return headers;
  };

  const requestBody = isForm
    ? body
    : body != null
      ? JSON.stringify(body)
      : undefined;

  try {
    let response = await fetchWithTimeout(
      url,
      { method, headers: buildHeaders(token), body: requestBody },
      timeoutMs,
      isForm,
    );

    // If an authenticated request got 401, retry once with a force-refreshed token
    if (response.status === 401 && isBackendUrl && auth?.currentUser) {
      const refreshedToken = await getFreshToken(true);
      if (refreshedToken) {
        response = await fetchWithTimeout(
          url,
          {
            method,
            headers: buildHeaders(refreshedToken),
            body: requestBody,
          },
          timeoutMs,
          isForm,
        );
      }

      if (response.status === 401 && auth?.currentUser) {
        notifyUnauthorized();
      }
    }

    const parsed = await parseResponse(response);
    const normalized = normalizeResponse(response, parsed);

    if (normalized.status === 403 && typeof normalized.oneYearPassed === "boolean") {
      notifyBillingCycle(normalized);
    }

    return normalized;
  } catch (err) {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.warn("[apiClient] request failed:", method, path, err?.message || err);
    }
    return networkErrorResult();
  }
};

export const apiClient = {
  get: (path, headers) =>
    executeRequest({
      method: "GET",
      path,
      extraHeaders: headers,
      timeoutMs: JSON_TIMEOUT_MS,
    }),
  post: (path, body, headers) =>
    executeRequest({
      method: "POST",
      path,
      body,
      extraHeaders: headers,
      timeoutMs: JSON_TIMEOUT_MS,
    }),
  put: (path, body, headers) =>
    executeRequest({
      method: "PUT",
      path,
      body,
      extraHeaders: headers,
      timeoutMs: JSON_TIMEOUT_MS,
    }),
  patch: (path, body, headers) =>
    executeRequest({
      method: "PATCH",
      path,
      body,
      extraHeaders: headers,
      timeoutMs: JSON_TIMEOUT_MS,
    }),
  delete: (path, headers) =>
    executeRequest({
      method: "DELETE",
      path,
      extraHeaders: headers,
      timeoutMs: JSON_TIMEOUT_MS,
    }),
  postForm: (path, formData, headers) =>
    executeRequest({
      method: "POST",
      path,
      body: formData,
      isForm: true,
      extraHeaders: headers,
      timeoutMs: FORM_TIMEOUT_MS,
    }),
};

export default apiClient;
