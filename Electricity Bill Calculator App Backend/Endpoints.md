# Endpoints Architecture

All protected endpoints verify the Firebase ID token through the `verifyToken` dependency in `Dependencies/verifyAuthToken.py` using the `authToken` request header (prefixed with `Bearer_`). Invalid or expired tokens raise an HTTP `401` error formatted by the global `httpExceptionHandler` in `main.py` using `errorResponse` (`displayUi=False`). Request validation failures across all routes are caught by the global `validationExceptionHandler` in `main.py` and returned as HTTP `422` via `errorResponse` (`displayUi=False`). Unexpected server errors across controllers and unhandled application exceptions (via `unhandledExceptionHandler` in `main.py`) are handled through `serverErrorResponse` in `Utils/responseHelper.py`, which logs the full exception traceback and returns HTTP `500` with `displayUi=True`.

---

## 1. User (`Routes/credentialsRoutes.py` — Prefix: `/user`)

### 1.1 Add User Credentials

#### Endpoint Description
- **Method & Path:** `POST /user/add-credentials`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Creates a new user profile document in the Firestore `Users` collection for an authenticated Firebase user.

#### Endpoint Execution Flow
1. FastAPI validates the JSON request body against the `Credentials` Pydantic model (`fullName`) and executes `verifyToken` to decode the Firebase ID token and extract `uid` and `email`.
2. The route delegates the request to `handleSetCredentials` in `Controllers/credentialsController.py`.
3. The controller calls `userExists` in `Services/User/addCredentialsService.py` (which uses `docExists` from `Utils/firestoreHelpers.py`) to check whether a document already exists at `Users/{uid}`.
4. If the user document already exists, the controller returns HTTP `409` via `errorResponse` (`displayUi=False`).
5. Otherwise, the controller calls `createUser` in `Services/User/addCredentialsService.py` (which uses `setDoc` from `Utils/firestoreHelpers.py`) to write `fullName` and `email` to `Users/{uid}`.
6. The controller returns HTTP `201` via `successResponse` with a confirmation message and `displayUi=True`.
7. Any unexpected exception is caught and returned as HTTP `500` via `serverErrorResponse` (`displayUi=True`).

---

### 1.2 Check Email Existence

#### Endpoint Description
- **Method & Path:** `GET /user/{email}`
- **Authentication:** Public (no token required)
- **Purpose:** Checks whether an email address is already registered in Firebase Authentication.

#### Endpoint Execution Flow
1. FastAPI validates the `email` path parameter as an `EmailStr` (invalid formats trigger HTTP `422` via `validationExceptionHandler`).
2. The route delegates the request to `handleEmailExists` in `Controllers/credentialsController.py`.
3. The controller calls `emailExists` in `Services/User/checkEmailExistsService.py`.
4. The service obtains the Firebase Auth module via `get_auth` in `Configuration/firebase_client.py` and looks up the user by email.
5. If the user exists in Firebase Authentication, the controller returns HTTP `200` via `successResponse` (`displayUi=True`).
6. If the user is not found, the controller returns HTTP `404` via `errorResponse` (`displayUi=True`).
7. Any unexpected exception is caught and returned as HTTP `500` via `serverErrorResponse` (`displayUi=True`).

---

## 2. BillData (`Routes/billDataRoutes.py` — Prefix: `/bill-data`)

### 2.1 Upload and Save Initial Bill Data

#### Endpoint Description
- **Method & Path:** `POST /bill-data`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Accepts an uploaded electricity bill image along with user-selected DISCO, consumer tariff status, and meter phase; extracts billing details and 12-month history via Google Gemini OCR; validates tariff eligibility rules; and saves the user's bill profile to the Firestore `BillData` collection.

#### Endpoint Execution Flow
1. FastAPI validates the multipart form fields (`disco`, `status`, `meterPhase`) against `DiscoType`, `ConsumerStatus`, and `MeterPhase` from `Models/billDataModels.py`, accepts `billImage`, and verifies the Firebase token via `verifyToken`.
2. The route delegates the request to `handleBillData` in `Controllers/billDataController.py`.
3. The controller checks `billDataExists` in `Services/BillData/setBillDataService.py` before invoking Gemini OCR; if `BillData/{uid}` already exists, it immediately returns HTTP `409` (`displayUi=True`).
4. The controller calls `validateImageUpload` in `Utils/imageValidator.py` to check allowed MIME types (HTTP `415`), read up to `MAX_IMAGE_SIZE + 1` bytes to verify non-empty bytes (HTTP `400`), and enforce the 1.5 MB size limit (HTTP `413`), returning an `errorResponse` (`displayUi=True`) on failure.
5. The controller sends the image bytes with `BILL_EXTRACTION_PROMPT` (from `Prompts/billExtractionPrompt.py`) to Google Gemini via `extract_from_image` in `Configuration/gemini_client.py` and parses the JSON response using `extractJSON` in `Utils/extractJson.py`.
6. If Gemini returns a non-object payload or marks extraction as unsuccessful, the controller returns HTTP `422` via `errorResponse` (`displayUi=True`).
7. The controller calls `validateStatusRules` in `Services/BillData/setBillDataService.py` (which uses shared `LIFELINE_THRESHOLD` and `PROTECTED_THRESHOLD` from `Services/Shared/billCalculator.py`) to verify that the extracted billing history and meter phase satisfy Lifeline, Protected, or Not Protected rules; failures return HTTP `422` (`displayUi=True`).
8. The controller prepends `currentBillDetails` onto `previousReadings`, constructs a `BillData` Pydantic model initializing `monthlyRunningUnits` to `unitsPresentReading`, and persists `BillData/{uid}` via `saveBillData` in `Services/BillData/setBillDataService.py` (HTTP `409`, `displayUi=True` if already created concurrently).
9. The controller returns HTTP `201` via `successResponse` (`displayUi=True`). Pydantic validation errors return HTTP `422` (`displayUi=False`), and unexpected errors return HTTP `500` via `serverErrorResponse`.

---

### 2.2 Get User Bill Data

#### Endpoint Description
- **Method & Path:** `GET /bill-data/get-bill-data`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Retrieves the authenticated user's saved electricity bill profile and billing history from Firestore.

#### Endpoint Execution Flow
1. FastAPI verifies the Firebase ID token via `verifyToken` and delegates to `handleGetBillData` in `Controllers/billDataController.py`.
2. The controller calls `getBillData` in `Services/BillData/getBillDataService.py` (using `getDoc` from `Utils/firestoreHelpers.py`) to fetch `BillData/{uid}`.
3. If no document exists for the user, the controller returns HTTP `404` via `errorResponse` (`displayUi=False`).
4. If found, the controller returns HTTP `200` via `successResponse` (`displayUi=False`) with the `BillData` document in `data`.
5. Any unexpected exception is caught and returned as HTTP `500` via `serverErrorResponse` (`displayUi=True`).

---

## 3. BillCalculation (`Routes/billCalculationRoutes.py` — Prefix: `/bill-calculation`)

### 3.1 Calculate Bill from Manual Meter Reading

#### Endpoint Description
- **Method & Path:** `POST /bill-calculation`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Calculates an itemized electricity bill from a manually entered meter reading (plus optional FPA and QTA rates), checks and updates consumer tariff status if thresholds are crossed, updates monthly running units, and records the calculation in Firestore.

#### Endpoint Execution Flow
1. FastAPI validates the JSON body against `BillCalculation` (`units >= 0`, optional `FPA >= 0`, optional `QTA >= 0`), verifies the Firebase ID token via `verifyToken`, and delegates to `handleCalculateBill` in `Controllers/billCalculationController.py`.
2. `handleCalculateBill` invokes the shared controller helper `_calculateAndSaveBill` inside `Controllers/billCalculationController.py`.
3. `_calculateAndSaveBill` fetches `BillData/{uid}` via `getBillData` (`Services/BillData/getBillDataService.py`); if missing, it returns HTTP `409` (`displayUi=False`).
4. It fetches active tariff slabs from `TariffRates` via `getTariffRates` (`Services/BillCalculation/getTariffRatesService.py`); if missing, it returns HTTP `500` (`displayUi=True`).
5. It validates that `unitsPresentReading` exists (HTTP `422` if missing), verifies the new reading is strictly greater than `monthlyRunningUnits` (HTTP `422`, `displayUi=True`), and computes `consumedUnits` by subtracting `unitsPresentReading` from the submitted reading (HTTP `422`, `displayUi=True` if negative).
6. It validates `status` is one of `Lifeline`, `Protected`, or `Not Protected` (HTTP `422` if missing/invalid), and evaluates status escalation via `decideNewStatus` in `Services/Shared/billCalculator.py`.
7. It computes slab-wise energy costs, fixed charges, FPA, QTA, electricity duty, FC surcharge, TV fee, GST, and `totalBill` via `calculateBill` in `Services/Shared/billCalculator.py`.
8. It atomically commits the `BillData/{uid}` update (`monthlyRunningUnits` and optional escalated `status`) together with the new `Readings` document (containing `uid`, `createdAt`, `previousStatus`, `status`, `statusUpdated`, `consumedUnits`, `totalBill`, `slabWiseEnergyCost`, and `billBreakDown`) in a single Firestore write batch via `persistBillCalculation` in `Services/BillCalculation/calculateBillService.py`.
9. It returns HTTP `200` via `successResponse` (`displayUi=False`) containing the calculated bill breakdown in `data`. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

### 3.2 Get All User Readings

#### Endpoint Description
- **Method & Path:** `GET /bill-calculation/get-readings`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Lists all saved meter reading bill summaries for the authenticated user, ordered from newest to oldest.

#### Endpoint Execution Flow
1. FastAPI validates the optional `limit` query parameter (`1`–`200`, defaulting to `50`), verifies the Firebase ID token via `verifyToken`, and delegates to `handleGetReadings` in `Controllers/billCalculationController.py`.
2. The controller calls `getReadingsByUid` in `Services/BillCalculation/getReadingsService.py`.
3. The service queries the Firestore `Readings` collection via `get_db` filtered by `uid`, ordered by `createdAt` descending, and bounded by `limit`, formatting each entry with `docId`, ISO-formatted `createdAt`, `consumedUnits`, `status`, and `totalBill`.
4. The controller returns HTTP `200` via `successResponse` (`displayUi=False`) with the readings list in `data`.
5. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

### 3.3 Get Active Tariff Rates

#### Endpoint Description
- **Method & Path:** `GET /bill-calculation/get-tariffrates`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Retrieves the currently active shared residential tariff slab rates from Firestore.

#### Endpoint Execution Flow
1. FastAPI verifies the Firebase ID token via `verifyToken` and delegates to `handleGetTariffRates` in `Controllers/billCalculationController.py`.
2. The controller calls `getTariffRates` in `Services/BillCalculation/getTariffRatesService.py`, which reads the configured document from the Firestore `TariffRates` collection via `getDoc`.
3. If the tariff document is missing, the controller returns HTTP `404` via `errorResponse` (`displayUi=True`).
4. Any Firestore timestamp fields on the document are converted to ISO 8601 strings, and the controller returns HTTP `200` via `successResponse` (`displayUi=False`) with the tariff configuration in `data`.
5. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

### 3.4 Get Single Reading Detail by Document ID

#### Endpoint Description
- **Method & Path:** `GET /bill-calculation/{docId}`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Retrieves the full itemized bill breakdown for a specific reading document owned by the authenticated user.

#### Endpoint Execution Flow
1. FastAPI validates the `docId` path parameter, verifies the Firebase ID token via `verifyToken`, and delegates to `handleGetReadingById` in `Controllers/billCalculationController.py`.
2. The controller calls `getReadingById` in `Services/BillCalculation/getReadingByIdService.py` to fetch `Readings/{docId}` via `getDoc` and serialize `createdAt` to ISO format.
3. If the document does not exist or its `uid` does not match the authenticated user's `uid`, the controller returns HTTP `404` via `errorResponse` (`displayUi=False`).
4. Otherwise, the controller returns HTTP `200` via `successResponse` (`displayUi=False`) with the full reading document in `data`.
5. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

### 3.5 Delete Reading by Document ID

#### Endpoint Description
- **Method & Path:** `DELETE /bill-calculation/{docId}`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Deletes the authenticated user's **latest** reading and atomically rolls back `monthlyRunningUnits` (and `status`, if that reading triggered a status escalation) on `BillData`.

#### Endpoint Execution Flow
1. FastAPI validates `docId`, verifies the Firebase ID token via `verifyToken`, and delegates to `handleDeleteReading` in `Controllers/billCalculationController.py`.
2. The controller calls `deleteReading` in `Services/BillCalculation/deleteReadingService.py`.
3. `deleteReading` fetches `Readings/{docId}` and verifies existence and ownership (`uid` match); if missing or unauthorized, it returns a not-found result and the controller responds with HTTP `404` (`displayUi=False`).
4. It queries the user's two most recent readings in `Readings` (ordered by `createdAt` descending, limit 2) and verifies that `docId` is the newest reading; if it is an older reading, the controller returns HTTP `409` (`displayUi=True`).
5. It reads `BillData/{uid}` and calculates the rollback `monthlyRunningUnits` (from the previous remaining reading's `consumedUnits` + `unitsPresentReading`, or back to `unitsPresentReading` if none remain) and reverts `status` to `previousStatus` if `statusUpdated` was true.
6. It commits the deletion of `Readings/{docId}` and the `BillData/{uid}` rollback update atomically in a single Firestore write batch.
7. On success, the controller returns HTTP `200` via `successResponse` (`displayUi=True`). If deletion fails due to an internal error, the controller returns HTTP `500` via `serverErrorResponse`.

---

### 3.6 Calculate Bill from Meter Photo (OCR)

#### Endpoint Description
- **Method & Path:** `POST /bill-calculation/meter-reading`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Extracts the current meter reading from an uploaded electricity meter image using Google Gemini OCR, then runs the exact same bill calculation, status escalation, and Firestore persistence flow as manual bill calculation.

#### Endpoint Execution Flow
1. FastAPI parses the multipart form (`billImage`, optional `FPA`, optional `QTA`), verifies the Firebase ID token via `verifyToken`, and delegates to `handleMeterReading` in `Controllers/billCalculationController.py`.
2. The controller validates the uploaded image via `validateImageUpload` in `Utils/imageValidator.py` (checking MIME type for HTTP `415`, non-empty bytes for HTTP `400`, and the 1.5 MB limit for HTTP `413`, all with `displayUi=True`).
3. The controller calls `extractMeterReading` in `Services/BillCalculation/meterReadingService.py`, which sends the image bytes and `PROMPT` from `Prompts/meterOCRPrompt.py` to Google Gemini via `extract_from_image` (`Configuration/gemini_client.py`) and parses the JSON via `extractJSON` (`Utils/extractJson.py`).
4. If Gemini reports an invalid or unreadable meter image, or if the extracted `units` is not a non-negative integer, the controller returns HTTP `422` via `errorResponse` (`displayUi=True`).
5. Otherwise, the controller invokes the shared `_calculateAndSaveBill` helper with the extracted reading, `FPA`, and `QTA`, executing the identical Firestore reads, cycle-baseline subtraction, status escalation, bill calculation, Firestore writes, and HTTP `200` response as `POST /bill-calculation`.
6. Any unexpected exception is caught and returned as HTTP `500` via `serverErrorResponse`.

---

## 4. Prediction (`Routes/predictionRoutes.py` — Prefix: `/ml-model`)

### 4.1 Predict Next Monthly Electricity Bill

#### Endpoint Description
- **Method & Path:** `GET /ml-model`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Predicts the user's next monthly electricity bill using the trained XGBoost ML model, the user's stored household/appliance profile in `ModelInputs`, their historical unit distribution in `BillData`, and active tariff rates—returning the itemized forecast without persisting prediction results.

#### Endpoint Execution Flow
1. FastAPI reads optional non-negative `FPA` and `QTA` query parameters (`>= 0`, defaulting to `0.0`), verifies the Firebase ID token via `verifyToken`, and delegates to `handlePredictBill` in `Controllers/predictionController.py`.
2. The controller fetches `BillData/{uid}` via `getBillData` (`Services/BillData/getBillDataService.py`); missing `BillData` returns HTTP `409` (`displayUi=False`), and empty `billingHistory` returns HTTP `422` (`displayUi=False`).
3. The controller fetches the user's stored household/appliance parameters from `ModelInputs/{uid}` via `getModelInput` in `Services/Shared/modelInputHelper.py`; if missing, it returns HTTP `409` (`displayUi=False`).
4. The controller calls `predictBill` in `Services/Prediction/predictBillService.py`, which retrieves the loaded XGBoost pipeline via `getModel` (`Services/Shared/mlModelLoader.py`) and runs inference on the user's model inputs. Runtime failures return HTTP `500` via `serverErrorResponse`.
5. The controller maps the raw ML prediction into the user's historical unit deciles using `mapPredictionToUnits` (`computeUnitsPercentiles` and `findPredictionBucket`) in `Services/Prediction/predictBillService.py`; if fewer than 12 months of valid billing history are available, it returns HTTP `422` (`displayUi=True`).
6. It determines `effectiveStatus` using `decideNewStatus` (`Services/Shared/billCalculator.py`) without modifying `BillData` in Firestore.
7. It fetches active tariff rates via `getTariffRates` (`Services/BillCalculation/getTariffRatesService.py`; HTTP `500`, `displayUi=True` if missing) and computes the forecasted itemized bill via `calculateBill` (`Services/Shared/billCalculator.py`).
8. The controller returns HTTP `200` via `successResponse` (`displayUi=False`) with `currentStatus`, `effectiveStatus`, `statusWouldChange`, `totalBill`, `slabWiseEnergyCost`, and `billBreakDown` in `data`. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

### 4.2 Save User Model Inputs

#### Endpoint Description
- **Method & Path:** `POST /ml-model/set-model-input`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Saves the authenticated user's initial household and appliance parameters in the Firestore `ModelInputs` collection for future ML bill predictions.

#### Endpoint Execution Flow
1. FastAPI validates the JSON body against `ModelInput` (`Models/mlInputModel.py`), verifies the Firebase ID token via `verifyToken`, and delegates to `handleSetModelInput` in `Controllers/predictionController.py`.
2. The controller checks whether `ModelInputs/{uid}` already exists via `modelInputExists` in `Services/Shared/modelInputHelper.py`; if it exists, it returns HTTP `409` via `errorResponse` (`displayUi=False`).
3. The controller dumps the validated model excluding `FPA` and `QTA`, and writes it to `ModelInputs/{uid}` via `saveModelInput` in `Services/Prediction/setModelInputService.py` (using `setDoc`).
4. The controller returns HTTP `201` via `successResponse` (`displayUi=True`).
5. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

### 4.3 Update User Model Inputs

#### Endpoint Description
- **Method & Path:** `PUT /ml-model/update-model-input`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Partially updates one or more household/appliance fields on the authenticated user's existing `ModelInputs` document.

#### Endpoint Execution Flow
1. FastAPI validates the JSON body against `ModelInputUpdate` (`Models/mlInputModel.py`), verifies the Firebase ID token via `verifyToken`, and delegates to `handleUpdateModelInput` in `Controllers/predictionController.py`.
2. The controller checks `modelInputExists` (`Services/Shared/modelInputHelper.py`); if `ModelInputs/{uid}` does not exist, it returns HTTP `404` via `errorResponse` (`displayUi=False`).
3. The controller extracts only the fields explicitly provided by the client (`exclude_unset` and `exclude_none`); if no fields were provided, it returns HTTP `400` (`displayUi=False`).
4. It merges the updated fields into `ModelInputs/{uid}` via `mergeModelInput` in `Services/Prediction/updateModelInputService.py` (using `updateDoc`).
5. The controller returns HTTP `200` via `successResponse` (`displayUi=True`).
6. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

## 5. Recommendation (`Routes/recommendationRoutes.py` — Prefix: `/smart-recommendation`)

### 5.1 Generate Smart Consumption Recommendation

#### Endpoint Description
- **Method & Path:** `GET /smart-recommendation`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Analyzes the user's current-cycle consumption pace, projects month-end unit usage, compares against their recent historical average, evaluates upcoming tariff threshold crossings and bill impact, and returns actionable energy-saving suggestions.

#### Endpoint Execution Flow
1. FastAPI verifies the Firebase ID token via `verifyToken` and delegates to `handleSmartRecommendation` in `Controllers/recommendationController.py`.
2. The controller calls `generateSmartRecommendation` in `Services/Recommendation/smartRecommendationService.py`.
3. The service fetches `BillData/{uid}` via `getBillData` (`Services/BillData/getBillDataService.py`); if `BillData` is missing, the controller returns HTTP `409` (`displayUi=False`).
4. It verifies that `readingDate`, `unitsPresentReading`, and `monthlyRunningUnits` exist and that at least one intermediate reading has been submitted in the current cycle (`monthlyRunningUnits > unitsPresentReading`); otherwise the controller returns HTTP `404` (`displayUi=True`).
5. It computes `cycleStart` and `nextReadingDate` in Pakistan Standard Time (`Asia/Karachi`, clamping `readingDate` to the target month's length via `_cycleStartDate` and `_nextReadingDate`) and calculates `daysElapsed` and `daysRemaining`; if `daysElapsed <= 0` (same day as `readingDate`), the controller returns HTTP `404` (`displayUi=True`) with an elapsed-days message.
6. Otherwise, the service calculates `unitsSoFar`, `dailyRate`, and `projectedMonthUnits`, computes the 6-month `_historicalAverage` (when at least 3 months of history are available), and derives `percentageVsAverage`, `averageDailyRate`, and `dailyRateChangePercent`.
7. It evaluates whether `projectedMonthUnits` triggers a status escalation using the shared `decideNewStatus` rule from `Services/Shared/billCalculator.py` (so `Lifeline` projected above `200` units escalates directly to `Not Protected`). When a crossing is projected, it fetches active tariffs via `getTariffRates` (`Services/BillCalculation/getTariffRatesService.py`) and runs `calculateBill` (`Services/Shared/billCalculator.py`) at both the current and next statuses to compute `billImpact`.
8. It assembles `headline`, `suggestions`, and all projection metrics, and the controller returns HTTP `200` via `successResponse` (`displayUi=False`) with the recommendation payload in `data`.
9. Any unexpected exception is caught and returned as HTTP `500` via `serverErrorResponse`.
