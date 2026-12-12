# Endpoints Architecture

All protected endpoints verify the Firebase ID token through the `verifyToken` dependency in `Dependencies/verifyAuthToken.py` using the `authToken` request header (prefixed with `Bearer_`). Invalid or expired tokens raise an HTTP `401` error formatted by the global `httpExceptionHandler` in `main.py` using `errorResponse` (`displayUi=False`). Request validation failures across all routes are caught by the global `validationExceptionHandler` in `main.py` and returned as HTTP `422` via `errorResponse` (`displayUi=False`). Unexpected server errors across controllers and unhandled application exceptions (via `unhandledExceptionHandler` in `main.py`) are handled through `serverErrorResponse` in `Utils/responseHelper.py`, which logs the full exception traceback and returns HTTP `500` with `displayUi=True`.

In addition, gated endpoints (all `/bill-calculation`, `/ml-model`, and `/smart-recommendation` routes, plus `GET /bill-data/get-bill-data`) run the user-specific `checkBillingCycle` dependency in `Dependencies/checkBillingCycle.py` after `verifyToken`. Using the user's `BillData/{uid}` document (`readingDate` and `billingHistory[0].month`), it computes the active billing cycle end date in Pakistan time (`Asia/Karachi`, clamping days 29–31 to the closing month's length). While the current PKT date is on or before the cycle end date, requests proceed normally; once past it, the dependency blocks only that user with HTTP `403` (`displayUi=True`, `code="BILLING_CYCLE_EXPIRED"`, and `oneYearPassed`): when 1–11 billing months have passed, `oneYearPassed` is `False` and `data` includes `monthsPassed` and `requiredMonths` (chronological `"Mon YYYY"` strings); when 12 or more months have passed, `oneYearPassed` is `True`, `data` is omitted, and the message prompts the user to upload their latest electricity bill. If `BillData/{uid}` does not exist yet (or lacks valid cycle fields), `checkBillingCycle` passes through so onboarding and endpoint-specific `404`/`409` handling remain unaffected. All `/user` routes, `POST /bill-data`, `POST /bill-data/months-cycle-data/manual`, and `POST /bill-data/months-cycle-data/image` are excluded from this check.

All API endpoints also enforce application-level Redis rate limiting via `Dependencies/rateLimiter.py` using an atomic Lua Sliding Window Counter and a hybrid `IP + email` (User/Auth), `IP + uid` (all other authenticated routes), or `IP`-only (health check) strategy, running before `checkBillingCycle` on gated routes: User/Auth (`5/min` per email, `15/min` per IP), Bill Data & Cycle Updates (`5/2min` per uid, `15/2min` per IP), Data Reads (`15/min` per uid, `45/min` per IP), Bill Calculation & Meter OCR (`5/min` per uid, `15/min` per IP), Model Inputs Mutations (`5/min` per uid, `15/min` per IP), ML & Smart Recommendations (`10/min` per uid, `30/min` per IP), and Health (`60/min` per IP). In addition, the three Gemini OCR endpoints (`POST /bill-data`, `POST /bill-data/months-cycle-data/image`, and `POST /bill-calculation/meter-reading`) share a secondary daily cap of `25` requests per 24 hours per `uid`. Exceeding any limit returns HTTP `429` with `displayUi=True`, a user-friendly message, and a `Retry-After` header; Redis errors fail open.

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
- **Method & Path:** `POST /bill-data` (optional query parameter `oneYearPassed`, boolean, default `false`)
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Accepts an uploaded electricity bill image along with user-selected DISCO, consumer tariff status, and meter phase; extracts billing details and 12-month history via Google Gemini OCR; validates tariff eligibility rules; and saves the user's bill profile to the Firestore `BillData` collection.

#### Endpoint Execution Flow
1. FastAPI validates the multipart form fields (`disco`, `status`, `meterPhase`) against `DiscoType`, `ConsumerStatus`, and `MeterPhase` from `Models/billDataModels.py`, accepts `billImage`, and verifies the Firebase token via `verifyToken`.
2. The route delegates the request to `handleBillData` in `Controllers/billDataController.py`.
3. Before invoking Gemini OCR, the controller checks `oneYearPassed`: when `false` (default), it calls `billDataExists` and returns HTTP `409` (`displayUi=True`) if `BillData/{uid}` already exists; when `true`, it fetches `BillData/{uid}` via `getBillData` (returning HTTP `404`, `displayUi=True` if missing) and verifies server-side via `getCycleEndDate` and `getPassedBillingMonths` (PKT) that at least 12 billing months have passed (returning HTTP `403`, `displayUi=True` if not).
4. The controller calls `validateImageUpload` in `Utils/imageValidator.py` to check allowed MIME types (HTTP `415`), read up to `MAX_IMAGE_SIZE + 1` bytes to verify non-empty bytes (HTTP `400`), and enforce the 1.5 MB size limit (HTTP `413`), returning an `errorResponse` (`displayUi=True`) on failure.
5. The controller sends the image bytes with `BILL_EXTRACTION_PROMPT` (from `Prompts/billExtractionPrompt.py`) to Google Gemini via `extract_from_image` in `Configuration/gemini_client.py` and parses the JSON response using `extractJSON` in `Utils/extractJson.py`.
6. If Gemini returns a non-object payload or marks extraction as unsuccessful, the controller returns HTTP `422` via `errorResponse` (`displayUi=True`).
7. When `oneYearPassed` is `true`, the controller first verifies that the extracted `consumerId` matches the stored `consumerId` (returning HTTP `422`, `displayUi=True` on mismatch) before running status rules. It then calls `validateStatusRules` in `Services/BillData/setBillDataService.py` (which uses shared `LIFELINE_THRESHOLD` and `PROTECTED_THRESHOLD` from `Services/Shared/billCalculator.py`) to verify that the extracted billing history and meter phase satisfy Lifeline, Protected, or Not Protected rules; failures return HTTP `422` (`displayUi=True`).
8. The controller prepends `currentBillDetails` onto `previousReadings` and constructs a `BillData` Pydantic model (including `consumerId`, validated as a non-empty digits-only string with leading zeros preserved, and initializing `monthlyRunningUnits` to `unitsPresentReading`). When `oneYearPassed` is `true`, it overwrites `BillData/{uid}` while deleting all `Readings` documents matching `uid` in batched Firestore writes via `replaceBillData` in `Services/BillData/setBillDataService.py`. When `oneYearPassed` is `false`, it persists `BillData/{uid}` via `saveBillData` (HTTP `409`, `displayUi=True` if already created concurrently).
9. The controller returns HTTP `200` (when `oneYearPassed=true`) or HTTP `201` (when `oneYearPassed=false`) via `successResponse` (`displayUi=True`). Pydantic validation errors return HTTP `422` (`displayUi=False`), and unexpected errors return HTTP `500` via `serverErrorResponse`.

---

### 2.2 Get User Bill Data

#### Endpoint Description
- **Method & Path:** `GET /bill-data/get-bill-data`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Billing Cycle Check:** Required (`checkBillingCycle`; returns HTTP `403` with `code="BILLING_CYCLE_EXPIRED"` and `displayUi=True` once the user's active PKT billing cycle has ended)
- **Purpose:** Retrieves the authenticated user's saved electricity bill profile and billing history from Firestore.

#### Endpoint Execution Flow
1. FastAPI verifies the Firebase ID token via `verifyToken` and delegates to `handleGetBillData` in `Controllers/billDataController.py`.
2. The controller calls `getBillData` in `Services/BillData/getBillDataService.py`, which uses Redis Cache-Aside (`bill_data:{uid}`, 21,600s / 6-hour TTL, fail-open fallback to Firestore via `getDoc`, never caching `None`; invalidated after every `BillData` mutation).
3. If no document exists for the user, the controller returns HTTP `404` via `errorResponse` (`displayUi=False`).
4. If found, the controller returns HTTP `200` via `successResponse` (`displayUi=False`) with the `BillData` document in `data`.
5. Any unexpected exception is caught and returned as HTTP `500` via `serverErrorResponse` (`displayUi=True`).

---

### 2.3 Submit Missing Monthly Cycle Readings Manually

#### Endpoint Description
- **Method & Path:** `POST /bill-data/months-cycle-data/manual`
- **Authentication:** Required (`verifyToken` via `authToken` header; excluded from `checkBillingCycle`)
- **Purpose:** Allows a user whose billing cycle has expired by 1 to 11 months to manually submit the closing cumulative meter readings for each required missing month, recalculating monthly bills and tariff status, and updating `BillData/{uid}` (preserving past `Readings` documents).

#### Endpoint Execution Flow
1. FastAPI validates the JSON body as a list of `ManualMonthCycleEntry` objects (`month`, `units >= 0`) and verifies the Firebase ID token via `verifyToken`, then delegates to `handleManualCycleUpdate` in `Controllers/billDataController.py`.
2. The controller fetches `BillData/{uid}` via `getBillData` (returning HTTP `404`, `displayUi=True` if missing) and computes the user's required missing months in Pakistan time via `getCycleEndDate` and `getPassedBillingMonths` from `Dependencies/checkBillingCycle.py`.
3. If 0 months have passed (cycle is still active), the controller returns HTTP `409` (`displayUi=True`); if 12 or more months have passed, it returns HTTP `403` (`displayUi=True`, `oneYearPassed=True`).
4. The controller fetches current tariff rates via `getTariffRates` (returning HTTP `503`, `displayUi=True` if unavailable) and delegates validation and calculation to `buildUpdatedCycleData` in `Services/BillData/manualCycleUpdateService.py`.
5. The service verifies that the submitted months match `requiredMonths` exactly (no missing, extra, or duplicate months) and validates sequential meter readings oldest-to-newest (`>= monthlyRunningUnits` for the oldest missing month and `>= previous month` for each subsequent month); any mismatch or ordering error returns HTTP `422` (`displayUi=True`).
6. For each missing month in chronological order, the service computes consumed units (using `unitsPresentReading` as the start baseline for the oldest missing month), recalculates the user's status (`Lifeline`, `Protected`, or `Not Protected`) from the updated billing history, calculates the month's bill via `calculateBill` (`FPA=0`, `QTA=0`), prepends the entry to `billingHistory`, and trims `billingHistory` to the latest 12 months.
7. The controller persists the updated `billingHistory`, `unitsPresentReading`, `monthlyRunningUnits`, and `status` to `BillData/{uid}` via `applyManualCycleUpdate` (past `Readings` documents are preserved).
8. The controller returns HTTP `200` via `successResponse` (`displayUi=True`) with `status`, `unitsPresentReading`, `monthsAdded`, and `addedEntries` in `data`; unexpected errors return HTTP `500` via `serverErrorResponse`.

---

### 2.4 Submit Missing Monthly Cycle Readings via Bill Image

#### Endpoint Description
- **Method & Path:** `POST /bill-data/bill-cycle-data/image`
- **Authentication:** Required (`verifyToken` via `authToken` header; excluded from `checkBillingCycle`)
- **Purpose:** Extracts 1 to 11 missing billing months and their monthly consumed units from an uploaded electricity bill image via Google Gemini OCR, verifies the user's `consumerId`, recalculates monthly bills and tariff status, and updates `BillData/{uid}` (preserving past `Readings` documents).

#### Endpoint Execution Flow
1. FastAPI accepts `billImage` (multipart file upload) and verifies the Firebase ID token via `verifyToken`, then delegates to `handleImageCycleUpdate` in `Controllers/billDataController.py`.
2. The controller validates the uploaded image via `validateImageUpload` (`415` unsupported type, `400` empty, `413` over 1.5 MB).
3. Before calling Gemini, the controller fetches `BillData/{uid}` (`404` if missing), verifies a stored `consumerId` exists (`422` if missing), and computes the user's required missing months in Pakistan time via `getCycleEndDate` and `getPassedBillingMonths` (`409` if 0 months passed, `403` with `oneYearPassed=True` if 12 or more months passed).
4. The controller builds the prompt via `buildImageCyclePrompt` in `Services/BillData/imageCycleUpdateService.py` (using `Prompts/billCycleExtractionPrompt.py` and injecting `requiredMonths` as JSON) and sends the image to Gemini via `extract_from_image`.
5. The controller parses Gemini's response with `extractJSON`. If `success` is `false`, it returns the model's invalid bill JSON directly with HTTP `422`. If `success` is `true`, it verifies `consumerId` matches the stored `consumerId` (`422`, `displayUi=True` on mismatch).
6. The controller fetches current tariff rates via `getTariffRates` (`503` if unavailable) and delegates validation and calculation to `buildUpdatedCycleDataFromImage`, which verifies `monthsData` matches `requiredMonths` with non-negative integer units, resolves status before calculating each month's bill (`FPA=0`, `QTA=0`), prepends each completed entry at index `0`, trims `billingHistory` to 12 entries, and adds total consumed units to `unitsPresentReading` and `monthlyRunningUnits`.
7. The controller persists the `BillData/{uid}` update via `applyManualCycleUpdate` (preserving past `Readings` documents), then returns HTTP `200` via `successResponse` (`displayUi=True`) with `status`, `unitsPresentReading`, `monthsAdded`, and `addedEntries` in `data`.

---

## 3. BillCalculation (`Routes/billCalculationRoutes.py` — Prefix: `/bill-calculation`)

All endpoints on this router require `checkBillingCycle` (`Dependencies/checkBillingCycle.py`), returning HTTP `403` with `code="BILLING_CYCLE_EXPIRED"` and `displayUi=True` once the authenticated user's active PKT billing cycle has ended.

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
2. The controller calls `getTariffRates` in `Services/BillCalculation/getTariffRatesService.py`, which uses Redis Cache-Aside (`tariff_rates:{docId}`, 86,400s TTL, fail-open fallback to Firestore `TariffRates` via `getDoc`; invalidated by `extractTariffRates` immediately after Firestore updates).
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
5. It reads `BillData/{uid}` and verifies that the reading's `createdAt` date (in Pakistan time) falls within the user's current monthly billing cycle (`readingDate`, failing closed with HTTP `409` and `displayUi=True` if outside the current cycle or if `createdAt`/`readingDate` is missing). It then calculates the rollback `monthlyRunningUnits` (from the previous remaining reading's `consumedUnits` + `unitsPresentReading`, or back to `unitsPresentReading` if none remain) and reverts `status` to `previousStatus` if `statusUpdated` was true.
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

All endpoints on this router require `checkBillingCycle` (`Dependencies/checkBillingCycle.py`), returning HTTP `403` with `code="BILLING_CYCLE_EXPIRED"` and `displayUi=True` once the authenticated user's active PKT billing cycle has ended.

### 4.1 Predict Next Monthly Electricity Bill

#### Endpoint Description
- **Method & Path:** `GET /ml-model`
- **Authentication:** Required (`verifyToken` via `authToken` header)
- **Purpose:** Predicts the user's next monthly electricity bill using the trained XGBoost ML model, the user's stored household/appliance profile in `ModelInputs`, their historical unit distribution in `BillData`, and active tariff rates—returning the itemized forecast without persisting prediction results.

#### Endpoint Execution Flow
1. FastAPI reads optional non-negative `FPA` and `QTA` query parameters (`>= 0`, defaulting to `0.0`), verifies the Firebase ID token via `verifyToken`, and delegates to `handlePredictBill` in `Controllers/predictionController.py`.
2. The controller fetches `BillData/{uid}` via `getBillData` (`Services/BillData/getBillDataService.py`); missing `BillData` returns HTTP `409` (`displayUi=False`), and empty `billingHistory` returns HTTP `422` (`displayUi=False`).
3. The controller fetches the user's stored household/appliance parameters from `ModelInputs/{uid}` via `getModelInput` in `Services/Shared/modelInputHelper.py`, which uses Redis Cache-Aside (`model_inputs:{uid}`, 86,400s / 24-hour TTL, fail-open fallback to Firestore, ISO timestamp normalization, never caching `None`); if missing, it returns HTTP `409` (`displayUi=False`).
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
3. The controller dumps the validated model excluding `FPA` and `QTA`, writes it (with `updatedAt`) to `ModelInputs/{uid}` via `saveModelInput` in `Services/Prediction/setModelInputService.py` (using `setDoc`), and invalidates `model_inputs:{uid}` in Redis.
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
4. It merges the updated fields (with `updatedAt`) into `ModelInputs/{uid}` via `mergeModelInput` in `Services/Prediction/updateModelInputService.py` (using `updateDoc`), and invalidates `model_inputs:{uid}` in Redis.
5. The controller returns HTTP `200` via `successResponse` (`displayUi=True`).
6. Unexpected exceptions return HTTP `500` via `serverErrorResponse`.

---

## 5. Recommendation (`Routes/recommendationRoutes.py` — Prefix: `/smart-recommendation`)

All endpoints on this router require `checkBillingCycle` (`Dependencies/checkBillingCycle.py`), returning HTTP `403` with `code="BILLING_CYCLE_EXPIRED"` and `displayUi=True` once the authenticated user's active PKT billing cycle has ended.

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

---

## 6. Health Check (`main.py` — Path: `/`)

### 6.1 Welcome / Health Check

#### Endpoint Description
- **Method & Path:** `GET /`
- **Authentication:** Public (no token required)
- **Purpose:** Returns a static welcome/health payload confirming the API is reachable.

#### Endpoint Execution Flow
1. The `rateLimitIp("health", 60, 60)` dependency in `Dependencies/rateLimiter.py` resolves the client IPv4 (`getClientIp`) and applies an IP-only Redis Sliding Window Counter under the `rl:health:ip:*` key namespace; exceeding `60` requests per 60-second window returns HTTP `429` via `AppHTTPException` (`displayUi=True`, `Retry-After` header). Pure-IPv6 clients skip the IP check, and Redis errors fail open.
2. The route returns HTTP `200` with a static JSON body: `{"message": "Welcome to Electricity Bill Calculator App Backend. And Fast Api Server is working fine and satisfactory", "success": true}`.
