import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { StyleSheet, useColorScheme } from "react-native";

import { secureStorage } from "../Config/secureStorage";
import { DARK_THEME, LIGHT_THEME } from "./nvidiaTokens";

const THEME_STORAGE_KEY = "ebcapp.themePreference";
const VALID_PREFERENCES = new Set(["system", "light", "dark"]);

const ThemeContext = createContext({
  theme: LIGHT_THEME,
  colors: LIGHT_THEME.colors,
  spacing: LIGHT_THEME.spacing,
  radius: LIGHT_THEME.radius,
  typography: LIGHT_THEME.typography,
  fonts: LIGHT_THEME.fonts,
  elevation: LIGHT_THEME.elevation,
  mode: "light",
  isDark: false,
  preference: "system",
  setPreference: () => {},
});

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState("system");

  useEffect(() => {
    let mounted = true;
    secureStorage
      .getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (mounted && saved && VALID_PREFERENCES.has(saved)) {
          setPreferenceState(saved);
        }
      })
      .catch(() => {
        // Non-fatal — retain system default
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setPreference = useCallback((nextPref) => {
    if (!VALID_PREFERENCES.has(nextPref)) return;
    setPreferenceState(nextPref);
    secureStorage.setItem(THEME_STORAGE_KEY, nextPref).catch(() => {
      // Non-fatal — live session theme still updated
    });
  }, []);

  const resolvedMode =
    preference === "system"
      ? systemScheme === "dark"
        ? "dark"
        : "light"
      : preference;

  const theme = resolvedMode === "dark" ? DARK_THEME : LIGHT_THEME;

  const value = useMemo(
    () => ({
      theme,
      colors: theme.colors,
      spacing: theme.spacing,
      radius: theme.radius,
      typography: theme.typography,
      fonts: theme.fonts,
      elevation: theme.elevation,
      mode: resolvedMode,
      isDark: resolvedMode === "dark",
      preference,
      setPreference,
    }),
    [theme, resolvedMode, preference, setPreference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

/**
 * Memoizes StyleSheet.create(factory(theme)) per active Light/Dark theme
 * to prevent per-render style object reallocation across screens & lists.
 */
export function useThemedStyles(factory) {
  const { theme } = useTheme();
  return useMemo(() => StyleSheet.create(factory(theme)), [theme, factory]);
}
