import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import { useTheme } from "../Theme";

import SplashScreen from "../SplashScreen/SplashScreen";
import PaginatedPageSliderScreen from "../PaginatedPageSliderScreen/PaginatedPageSliderScreen";
import WelcomeScreen from "../WelcomeScreen/WelcomeScreen";
import SignUpScreen from "../Auth/SignupScreen/SignupScreen";
import LoginScreen from "../Auth/LoginScreen/LoginScreen";
import ForgotPasswordScreen from "../Auth/ForgotPasswordScreen/ForgotPasswordScreen";
import BillDataScreen from "../BillDataScreen/BillDataScreen";
import ReadingsScreen from "../ReadingsScreen/ReadingsScreen";
import DashboardScreen from "../DashboardScreen/DashboardScreen";
import TariffRatesScreen from "../TariffRatesScreen/TariffRatesScreen";
import SingleReadingScreen from "../SingleReadingScreen/SingleReadingScreen";
import BillCalculationScreen from "../BillCalculationScreen/BillCalculationScreen";
import SmartRecommendationScreen from "../SmartRecommendationScreen/SmartRecommendationScreen";
import ModelInputsScreen from "../ModelInputsScreen/ModelInputsScreen";
import BillPredictionScreen from "../BillPredictionScreen/BillPredictionScreen";
import PastMonthlyCyclesScreen from "../PastMonthlyCyclesScreen/PastMonthlyCyclesScreen";

import FloatingTabBar from "./Components/FloatingTabBar";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.canvas },
      }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tab.Screen name="DashboardScreen" component={DashboardScreen} />
      <Tab.Screen name="ReadingsScreen" component={ReadingsScreen} />
      <Tab.Screen
        name="SmartRecommendationScreen"
        component={SmartRecommendationScreen}
      />
      <Tab.Screen
        name="BillPredictionScreen"
        component={BillPredictionScreen}
      />
      <Tab.Screen name="TariffRatesScreen" component={TariffRatesScreen} />
      <Tab.Screen name="ModelInputsScreen" component={ModelInputsScreen} />
    </Tab.Navigator>
  );
}

export default function Layout() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      initialRouteName="SplashScreen"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_left",
        animationDuration: 500,
        contentStyle: { backgroundColor: colors.canvas },
      }}
    >
      {/* ---------- Onboarding ---------- */}
      <Stack.Screen name="SplashScreen" component={SplashScreen} />
      <Stack.Screen
        name="PaginatedPageSliderScreen"
        component={PaginatedPageSliderScreen}
      />
      <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />

      {/* ---------- Auth ---------- */}
      <Stack.Screen name="SignUpScreen" component={SignUpScreen} />
      <Stack.Screen name="LoginScreen" component={LoginScreen} />
      <Stack.Screen
        name="ForgotPasswordScreen"
        component={ForgotPasswordScreen}
      />

      {/* ---------- Post-login setup ---------- */}
      <Stack.Screen name="BillDataScreen" component={BillDataScreen} />

      {/* ---------- Billing cycle catch-up (no tab bar, no back path) ---------- */}
      <Stack.Screen
        name="PastMonthlyCyclesScreen"
        component={PastMonthlyCyclesScreen}
        options={{ gestureEnabled: false }}
      />

      {/* ---------- Main app (Floating Bottom Navigation Bar) ---------- */}
      <Stack.Screen name="MainTabs" component={MainTabs} />

      {/* ---------- Detail screens (tab bar hidden automatically) ---------- */}
      <Stack.Screen
        name="SingleReadingScreen"
        component={SingleReadingScreen}
      />
      <Stack.Screen
        name="BillCalculationScreen"
        component={BillCalculationScreen}
      />
    </Stack.Navigator>
  );
}
