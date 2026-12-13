This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Project Development Approach

I develop the React project page-by-page and module-by-module. I first complete one page or module before moving on to the next.

For each page or module, I follow this approach:

1. **UI Development:** First, develop and complete the UI of the page or module.
2. **Backend Integration:** Once the UI is completed, connect the page or module to its specific backend API endpoints.
3. **Response and Error Handling:** Handle the API responses, server-side exceptions, errors, and behaviors appropriately within the client-side architecture and UI.

## Frontend Folder Structure (My Project project folder structure)

All project code is located inside the src directory.

1. Components

The Components folder contains components that are shared across the project.

Any component reused across more than two screens is classified as a shared component. Our project includes several shared components, such as BillBreakDownCard.js and BrandHeader.js.

2. Hooks

The Hooks folder contains hooks that are shared across the project.

Any hook reused across more than two screens is classified as a shared hook. Our project includes shared hook, such as useCountUp.js

3. Utils

The Utils folder contains utility functions that are shared across the project.

Note: All three of these folders are located inside the Common folder.

3. Configuration

The Configuration folder contains configurations for external services used in the project, such as Firebase and backend configuration.

5. Project Page/Module Folders

Each page/module has its own dedicated folder containing:

Main file (like Dashboard.jsx)

-> components

-> hooks

-> utils

The components, hooks, and utils folders inside a specific page/module contain only the components, hooks, and utility functions that belong to that page/module.

If a component, hook, or utility function is initially used within a specific page/module but is later shared by another page/module, it must be moved to the corresponding global Components, Hooks, or Utils folder.

These page/module folders are not limited to a single folder. The project can contain multiple such folders.

DashboardScreen, ReadingsScreen, SplashScreen, and Layout are examples of project page/module folders.

## Project Screens / Modules

### 1. Total Screen Count (16 Screens)

1. `SplashScreen`
2. `PaginatedPageSliderScreen`
3. `WelcomeScreen`
4. `SignUpScreen`
5. `LoginScreen`
6. `ForgotPasswordScreen`
7. `BillDataScreen`
8. `PastMonthlyCyclesScreen`
9. `DashboardScreen` (MainTabs)
10. `ReadingsScreen` (MainTabs)
11. `SmartRecommendationScreen` (MainTabs)
12. `BillPredictionScreen` (MainTabs)
13. `TariffRatesScreen` (MainTabs — hidden from bottom bar, opened via Account popup)
14. `ModelInputsScreen` (MainTabs — hidden from bottom bar, opened via Account popup or 409 redirect)
15. `SingleReadingScreen` (Detail Stack)
16. `BillCalculationScreen` (Detail Stack)

---

### 2. App Design Description

- **Theme & Color System:** Supports Light and Dark modes (`Theme/ThemeContext.js`). No dark-background cards or components are allowed in Light Mode.
- **Layout & Cards:**
  - Shared `AppTopBar` (app name + logo, no bottom border) at the top of primary screens, with `FloatingTabBar` at the bottom for `MainTabs` (`Dashboard`, `Readings`, `Insights`, `Prediction`).
  - Rounded cards (`borderRadius: 16–20`) and rounded primary/secondary buttons (`borderRadius: 14–16`). Exception: `Upload Meter Image` on `BillCalculationScreen` uses sharp corners.
  - Full-width `16:9` theme-aware hero images (`Top-Image.png` / `Top-Image-dark.png`) on `BillDataScreen`, `PastMonthlyCyclesScreen`, `ModelInputsScreen`, `BillPredictionScreen`, and `DashboardScreen`.
  - Global `EmptyState` (theme-aware Not Found image) and blurred-background `ErrorPopup` / `StatusChangePopup` / `DeleteReadingPopup` / `AccountPopup`.
- **Animations:**
  - **Liquid Glass Fill Animation:** Green liquid fill-up on screen render (decoupled from API calls, plays immediately after skeleton loading ends) on `ReadingsScreen` (Units Consumed), `SingleReadingScreen` (Total Bill), `BillCalculationScreen` (Calculated Bill), and `BillPredictionScreen` (Estimated Bill).
  - **Elastic Ribbon Animation:** Interactive green diagonal guitar-string/bowstring ribbon (`ElasticRibbonOverlay`) on `DashboardScreen` anchored flush to top-left screen edges with full-screen stretching and elastic snap-back.
- **Strict Design Restrictions:**
  - **No icons** across `ReadingsScreen` (except delete icon on the latest reading only), `SingleReadingScreen` (except back icon), `BillCalculationScreen` (except back icon and upload icon on `Upload Meter Image`), `StatusChangePopup`, `ModelInputsScreen`, `BillPredictionScreen`, and `PastMonthlyCyclesScreen`.
  - **No small green/yellow/red corner cubes** (`CornerSquare`) on any card or popup.
  - **User-friendly copy:** No technical ML/model wording on `ModelInputsScreen` (use "Home Appliances Details").

---

### 3. Screen-by-Screen Documentation

#### 1. `SplashScreen`
- **Basic Description:** Initial launch screen displaying the app branding while checking Firebase auth state.
- **Navigation Logic:** Routes authenticated users to `MainTabs` (`DashboardScreen`) or `BillDataScreen` if bill profile is missing; routes unauthenticated users to `WelcomeScreen`.
- **Data Flow:** Reads Firebase Auth session state; no direct backend API calls.

#### 2. `PaginatedPageSliderScreen`
- **Basic Description:** Post-login onboarding slider introducing key app features.
- **Navigation Logic:** Replaces stack with `BillDataScreen` on completion/skip.
- **Data Flow:** Static local slide content; no backend API calls.

#### 3. `WelcomeScreen`
- **Basic Description:** Entry screen for unauthenticated users.
- **Navigation Logic:** Navigates to `LoginScreen` or `SignUpScreen`.
- **Data Flow:** Static UI; no backend API calls.

#### 4. `SignUpScreen`
- **Basic Description:** User registration screen supporting Email/Password and Google Sign-In.
- **Navigation Logic:** On success, navigates to `PaginatedPageSliderScreen` / `BillDataScreen`.
- **Data Flow:**
  - **Endpoints:** `POST /user/add-credentials` (`API_ENDPOINTS.USER.ADD_CREDENTIALS`).
  - **Internal Flow:** Authenticates with Firebase, then registers user credentials in Firestore `Users` collection.
  - **Error/Edge Cases:** Prevents duplicate email registration; displays inline/popup validation errors.

#### 5. `LoginScreen`
- **Basic Description:** User sign-in screen supporting Email/Password and Google Sign-In.
- **Navigation Logic:** Navigates to `ForgotPasswordScreen`, or resets/replaces stack to `PaginatedPageSliderScreen` / `MainTabs` on success.
- **Data Flow:** Firebase Auth sign-in; handles invalid credentials and network errors.

#### 6. `ForgotPasswordScreen`
- **Basic Description:** Password reset screen.
- **Navigation Logic:** Back navigation to `LoginScreen` via `navigation.goBack()`.
- **Data Flow:**
  - **Endpoints:** `GET /user/{email}` (`API_ENDPOINTS.USER.CHECK_EMAIL`) + Firebase `sendPasswordResetEmail`.
  - **Error/Edge Cases:** Verifies email exists before sending reset link; displays error if email is not found.

#### 7. `BillDataScreen`
- **Basic Description:** Initial or renewal setup screen for DISCO selection, bill image upload, or manual bill details.
- **Navigation Logic:** On success, replaces stack with `MainTabs` (`DashboardScreen`); also targeted globally by `apiClient` when `403` returns `oneYearPassed: true`.
- **Data Flow:**
  - **Endpoints:** `GET /bill-data/get-bill-data` (mount check, skipped when `oneYearPassed=true`), `POST /bill-data` (appends `?oneYearPassed=true` only in 403 renewal mode).
  - **Success/Error States:** Green success banner on save; blurred `ErrorPopup` on server errors; `EmptyState` if needed.
- **Basic Layout Description:** `AppTopBar`, `16:9` theme-aware hero image, optional green-bordered notice card in `oneYearPassed` mode, DISCO selector cards with DISCO images, `BillImagePicker`, and rounded green `Continue` button.

#### 8. `PastMonthlyCyclesScreen`
- **Basic Description:** Catch-up screen for entering missing previous months' meter readings when a billing cycle has lapsed (`oneYearPassed: false`).
- **Navigation Logic:** Opened via global `403` handler; hides bottom navbar, has no back button, and blocks Android hardware back (`BackHandler`). On success, resets navigation to `MainTabs` (`DashboardScreen`).
- **Data Flow:**
  - **Endpoints:** `POST /bill-data/months-cycle-data/manual` or `POST /bill-data/months-cycle-data/image`.
  - **Internal Flow:** Dynamically renders inputs for `requiredMonths` from the `403` response. Strict mutual exclusion: typing in any monthly field disables `BillImagePicker`; selecting an image disables all monthly inputs.
  - **Error/Edge Cases:** Sequential client-side validation; server errors shown in blurred `ErrorPopup`.
- **Basic Layout Description:** `AppTopBar`, full-width `16:9` theme-aware top image, then two separate rounded cards: (1) `Missing Monthly Readings` heading + notice message card, and (2) meter readings card with the hint, cumulative meter-reading inputs (`Meter reading at the end of {Month Year}`), `OR` divider, `BillImagePicker` (`Recent Bill Image`), and the feedback banner; green rounded `Submit Monthly Readings` button below both cards.

#### 9. `DashboardScreen`
- **Basic Description:** Home tab displaying the user's current bill profile, meter/tariff summary, and 12-month billing history.
- **Navigation Logic:** Primary tab in `MainTabs`; Account popup provides access to `TariffRatesScreen` and `ModelInputsScreen` (`Update Home Appliances`).
- **Data Flow:**
  - **Endpoints:** `GET /bill-data/get-bill-data`.
  - **Error/Edge Cases:** Displays `EmptyState` when no bill data exists; global `403` handler redirects if billing cycle is incomplete.
- **Basic Layout Description:** `AppTopBar` + interactive green `ElasticRibbonOverlay` across the top-left corner, `16:9` top image, billing summary cards, and monthly history list.

#### 10. `ReadingsScreen`
- **Basic Description:** Displays the user's meter readings list and current-month units consumed.
- **Navigation Logic:** Tapping a reading opens `SingleReadingScreen`; tapping `Add Reading` opens `BillCalculationScreen`.
- **Data Flow:**
  - **Endpoints:** `GET /bill-calculation/get-readings` (paginated, 5 items per page on scroll), `DELETE /bill-calculation/{docId}` (latest reading only).
  - **Internal Flow:** Single initial fetch on render; incremental pagination on scroll without replaying the liquid animation.
  - **Error/Edge Cases:** Shows `EmptyState` with actual month label (not "This month") when no readings exist; `DeleteReadingPopup` with blurred background.
- **Basic Layout Description:** `AppTopBar`, green `Units Consumed` card with liquid glass fill animation, transparent-with-border `Add Reading` (`+`) button, and compact single-list reading cards (bill amount without inner card/label, delete icon on latest reading only).

#### 11. `SmartRecommendationScreen`
- **Basic Description:** Displays AI-tailored electricity consumption insights and projected status-crossing alerts (labeled "Recommendations" in UI, "Insights" on bottom tab bar).
- **Navigation Logic:** Tab in `MainTabs`.
- **Data Flow:**
  - **Endpoints:** `GET /smart-recommendation`.
  - **Error/Edge Cases:** Handles `404` (`daysElapsed <= 0`) and empty states with `EmptyState` / `ErrorPopup`.

#### 12. `BillPredictionScreen`
- **Basic Description:** Displays the XGBoost ML next-month bill forecast, predicted units, consumer status projection, and itemized bill breakdown.
- **Navigation Logic:** Tab in `MainTabs`. If `GET /ml-model` returns `409` (missing model inputs), redirects to `ModelInputsScreen`.
- **Data Flow:**
  - **Endpoints:** `GET /ml-model`.
  - **Success/Error States:** Displays estimated bill with liquid glass fill animation (total bill amount bolded in `Times New Roman`), predicted units card (transparent + green border), and slab-wise breakdown; blurred `ErrorPopup` on errors.
- **Basic Layout Description:** `AppTopBar`, full-width `16:9` theme-aware top image, rounded liquid-fill Estimated Bill card, rounded Predicted Units card, and Bill Details section (zero icons, zero corner cubes).

#### 13. `TariffRatesScreen`
- **Basic Description:** Displays active NEPRA residential electricity tariff slabs and charges.
- **Navigation Logic:** Opened from the Account popup (hidden from `FloatingTabBar`).
- **Data Flow:**
  - **Endpoints:** `GET /bill-calculation/get-tariffrates`.
  - **Error/Edge Cases:** Displays `EmptyState` if tariff data is unavailable.

#### 14. `ModelInputsScreen`
- **Basic Description:** User-facing "Home Appliances Details" form for entering or updating household/appliance parameters.
- **Navigation Logic:** Opened from Account popup (`Update Home Appliances`) or via `409` redirect from `BillPredictionScreen`. On successful create or update, navigates directly to `BillPredictionScreen`.
- **Data Flow:**
  - **Endpoints:** `GET /ml-model/get-model-inputs`, `POST /ml-model/set-model-input`, `PUT /ml-model/update-model-input`.
  - **Internal Flow:** Maps UI labels to API values per `ModelInputsMapping.md`. In update mode, pre-fills fields and sets button text to `"Update Home Appliances"`; if no inputs exist, shows `EmptyState` with `"Add Home Appliances"` button.
  - **Error/Edge Cases:** All fields mandatory; submit disabled until complete; server errors shown in blurred `ErrorPopup`.
- **Basic Layout Description:** `AppTopBar`, `16:9` theme-aware top image (flush with card below), full-width straight-cornered `Home Appliances Details` card with centered title, scrollable dropdowns with item images (no icons), and green rounded submit button.

#### 15. `SingleReadingScreen`
- **Basic Description:** Detailed view of a single meter reading, showing total bill, meter reading details, and slab-wise breakdown.
- **Navigation Logic:** Pushed from `ReadingsScreen`; back icon returns via `navigation.goBack()`.
- **Data Flow:**
  - **Endpoints:** `GET /bill-calculation/{docId}`.
  - **Internal Flow:** Plays liquid glass fill animation on the Total Bill card immediately on render.
- **Basic Layout Description:** Rounded light/dark-theme cards, back icon only, `"Meter Reading"` and `"Status Updated"` copy, zero corner cubes.

#### 16. `BillCalculationScreen`
- **Basic Description:** Allows calculating a new bill either by entering manual meter units or uploading a meter image, plus optional FPA and QTA.
- **Navigation Logic:** Pushed from `ReadingsScreen` (`Add Reading`); back icon returns via `navigation.goBack()`.
- **Data Flow:**
  - **Endpoints:** `POST /bill-calculation` (manual units) or `POST /bill-calculation/meter-reading` (multipart meter image + FPA/QTA).
  - **Internal Flow:** Strict mutual exclusion between manual `UNITS CONSUMED` input and `Upload Meter Image` button. On success, displays green liquid-fill Calculated Bill card and triggers `StatusChangePopup` (blurred background) if status changed.
  - **Error/Edge Cases:** On error, clears uploaded meter image and shows blurred `ErrorPopup`.
- **Basic Layout Description:** `AppTopBar`/back header (`"Enter meter units to calculate bill"`), `UNITS CONSUMED` input, `OR` divider, sharp-cornered transparent `Upload Meter Image` button with upload icon, FPA/QTA inputs, and transparent-with-border rounded `Calculate Bill` button.

## Integrations and External Services

- **Firebase Authentication:** Used for user authentication via Email and Password.
