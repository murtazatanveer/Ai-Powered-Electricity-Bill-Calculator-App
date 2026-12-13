import { useEffect, useMemo, useRef } from "react";
import { View } from "react-native";
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";

import Layout from "./Src/Layout/Layout";
import { ThemeProvider, useTheme } from "./Src/Theme";
import {
  registerUnauthorizedHandler,
  registerBillingCycleHandler,
} from "./Src/Config/apiClient";
import { auth } from "./Src/Config/FirebaseConfig";
import { signOutUser } from "./Src/Config/authService";
import { queryClient } from "./Src/Common/Utils/queryClient";
import { clearAllUserBillDataCaches } from "./Src/Common/Utils/cacheStorage";

const navigationRef = createNavigationContainerRef();

function AppShell() {
  const { colors, isDark } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_700Bold,
    Magesta: require("./assets/Magesta.ttf"),
  });

  const prevUidRef = useRef(auth.currentUser?.uid || null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const nextUid = user?.uid || null;
      const prevUid = prevUidRef.current;
      if (prevUid && prevUid !== nextUid) {
        clearAllUserBillDataCaches(prevUid);
      }
      prevUidRef.current = nextUid;
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(async () => {
      try {
        await signOutUser();
      } catch {
        // Non-fatal — still reset to LoginScreen
      }
      if (navigationRef.isReady()) {
        navigationRef.reset({
          index: 0,
          routes: [{ name: "WelcomeScreen" }],
        });
      }
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    registerBillingCycleHandler((result) => {
      if (!navigationRef.isReady()) return;
      const current = navigationRef.getCurrentRoute();

      if (result.oneYearPassed) {
        if (
          current?.name === "BillDataScreen" &&
          current.params?.oneYearPassed === true
        ) {
          return;
        }
        navigationRef.reset({
          index: 0,
          routes: [
            {
              name: "BillDataScreen",
              params: { oneYearPassed: true, notice: result.message },
            },
          ],
        });
        return;
      }

      if (current?.name === "PastMonthlyCyclesScreen") return;
      const requiredMonths = result.raw?.data?.requiredMonths;
      navigationRef.reset({
        index: 0,
        routes: [
          {
            name: "PastMonthlyCyclesScreen",
            params: {
              requiredMonths: Array.isArray(requiredMonths) ? requiredMonths : [],
              notice: result.message,
            },
          },
        ],
      });
    });

    return () => {
      registerBillingCycleHandler(null);
    };
  }, []);

  const navigationTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.canvas,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.error,
      },
    };
  }, [isDark, colors]);

  if (!fontsLoaded && !fontError) {
    return <View style={{ flex: 1, backgroundColor: colors.canvas }} />;
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navigationTheme}>
      <Layout />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppShell />
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
