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

1. **Splash Screen**
   Appears when the app starts.

2. **Welcome Screen**
   Appears after the Splash Screen and allows the user to navigate to either the Login Screen or the Signup Screen.

3. **Auth**
   Contains the Firebase Email and Password authentication components, design, styling, and business logic for the app. It consists of three parts, each with its own functionality and business logic:
   - **Login Screen:** Handles user login via Firebase Email and Password authentication.
   - **Signup Screen:** Handles user signup via Firebase Email and Password authentication.
   - **ForgetPasswordScreen:** Handles the user's forgot-password flow.

4. **Bill Data Screen**
   Appears after user signup and allows the user to enter their bill details into the app.

5. **Dashboard Screen**
   Displays the user's bill data and previous monthly billing history.

6. **Readings Screen**
   Displays user-specific meter readings along with their corresponding calculated bills.

7. **Single Reading Screen**
   Appears when the user selects any reading from the Readings Screen, displaying detailed information for that specific reading, such as the calculated bill and bill breakdown.

8. **Bill Calculations Screen**
   Allows the user to enter their meter readings to calculate their current electricity bill.

9. **Tariff Rates Screen**
   Displays the tariff rates.

10. **Smart Recommendation Screen**
    Displays smart recommendations tailored to the user's usage.

11. **Theme**
    Contains the project theme definitions, including `COLORS`, `GRADIENTS`, `TYPOGRAPHY`, etc.

12. **Layout**
    Defines the overall project layout, app flow, and navigation logic. Using React Native Stack Navigation with a Custom Drawer, it determines which screen to display when a specific event occurs.

## Integrations and External Services

- **Firebase Authentication:** Used for user authentication via Email and Password.
