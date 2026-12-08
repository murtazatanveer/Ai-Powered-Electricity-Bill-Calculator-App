import { useEffect } from "react";
import {
  NavigationContainer,
  createNavigationContainerRef,
} from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import Layout from "./Src/Layout/Layout";
import { registerUnauthorizedHandler } from "./Src/Config/apiClient";
import { signOutUser } from "./Src/Config/authService";

const navigationRef = createNavigationContainerRef();

export default function App() {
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
          routes: [{ name: "LoginScreen" }],
        });
      }
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer ref={navigationRef}>
        <Layout />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
