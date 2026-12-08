import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const CHUNK_SIZE = 1800;
const CHUNK_PREFIX = "__chunked__:";

/**
 * expo-secure-store only allows alphanumeric characters, `.`, `-`, and `_`.
 * Firebase Auth keys contain characters like `:` and `[` `]`
 * (e.g. `firebase:authUser:<apiKey>:[DEFAULT]`).
 * Escaping `_` and disallowed characters into hex tokens guarantees
 * valid, collision-free SecureStore keys.
 */
export const sanitizeKey = (key) =>
  String(key).replace(/[^A-Za-z0-9.-]/g, (ch) =>
    ch === "_" ? "__" : `_${ch.charCodeAt(0).toString(16)}_`,
  );

const chunkKey = (safeKey, index) => `${safeKey}.c.${index}`;

const parseChunkCount = (raw) => {
  if (typeof raw !== "string" || !raw.startsWith(CHUNK_PREFIX)) return null;
  const count = Number.parseInt(raw.slice(CHUNK_PREFIX.length), 10);
  return Number.isInteger(count) && count > 0 ? count : null;
};

/**
 * Factory accepting a backend (`getItemAsync`, `setItemAsync`, `deleteItemAsync`)
 * so the chunking and key-sanitization logic is both reusable and unit-testable.
 */
export const createSecureStorageAdapter = (backend, isWeb) => {
  const deleteOldChunks = async (safeKey, fromIndex, totalCount) => {
    for (let i = fromIndex; i < totalCount; i += 1) {
      await backend.deleteItemAsync(chunkKey(safeKey, i));
    }
  };

  return {
    async getItem(key) {
      if (isWeb) {
        try {
          return globalThis?.localStorage?.getItem(key) ?? null;
        } catch {
          return null;
        }
      }

      const safeKey = sanitizeKey(key);
      const raw = await backend.getItemAsync(safeKey);
      if (raw == null) return null;

      const count = parseChunkCount(raw);
      if (count == null) return raw;

      const parts = [];
      for (let i = 0; i < count; i += 1) {
        const part = await backend.getItemAsync(chunkKey(safeKey, i));
        if (part == null) return null;
        parts.push(part);
      }
      return parts.join("");
    },

    async setItem(key, value) {
      const strValue = String(value);

      if (isWeb) {
        try {
          globalThis?.localStorage?.setItem(key, strValue);
        } catch {
          // Ignore storage quota / private-mode errors on Web
        }
        return;
      }

      const safeKey = sanitizeKey(key);
      const previousRaw = await backend.getItemAsync(safeKey);
      const previousCount = parseChunkCount(previousRaw) ?? 0;

      if (strValue.length <= CHUNK_SIZE) {
        await backend.setItemAsync(safeKey, strValue);
        if (previousCount > 0) {
          await deleteOldChunks(safeKey, 0, previousCount);
        }
        return;
      }

      const count = Math.ceil(strValue.length / CHUNK_SIZE);
      for (let i = 0; i < count; i += 1) {
        const slice = strValue.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        await backend.setItemAsync(chunkKey(safeKey, i), slice);
      }
      await backend.setItemAsync(safeKey, `${CHUNK_PREFIX}${count}`);

      if (previousCount > count) {
        await deleteOldChunks(safeKey, count, previousCount);
      }
    },

    async removeItem(key) {
      if (isWeb) {
        try {
          globalThis?.localStorage?.removeItem(key);
        } catch {
          // Ignore private-mode errors on Web
        }
        return;
      }

      const safeKey = sanitizeKey(key);
      const raw = await backend.getItemAsync(safeKey);
      const count = parseChunkCount(raw) ?? 0;

      if (count > 0) {
        await deleteOldChunks(safeKey, 0, count);
      }
      await backend.deleteItemAsync(safeKey);
    },
  };
};

export const secureStorage = createSecureStorageAdapter(
  SecureStore,
  Platform.OS === "web",
);

export default secureStorage;
