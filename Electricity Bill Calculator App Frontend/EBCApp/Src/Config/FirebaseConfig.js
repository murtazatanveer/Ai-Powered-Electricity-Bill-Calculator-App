import { Platform } from "react-native";
import { initializeApp, getApps, getApp } from "firebase/app";
import * as firebaseAuth from "firebase/auth";
import secureStorage from "./secureStorage";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase (Fast Refresh safe)
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Use expo-secure-store persistence on iOS/Android; default web persistence on Expo Web
let authInstance;
if (Platform.OS === "web") {
  authInstance = firebaseAuth.getAuth(app);
} else {
  try {
    authInstance = firebaseAuth.initializeAuth(app, {
      persistence: firebaseAuth.getReactNativePersistence(secureStorage),
    });
  } catch {
    // Already initialized (e.g. during Fast Refresh)
    authInstance = firebaseAuth.getAuth(app);
  }
}

export const auth = authInstance;

export default app;
