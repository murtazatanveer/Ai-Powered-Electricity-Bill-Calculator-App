# A. Project Folder Structure

The backend project is organized into the following folders:

### 1. Configuration

Contains project configuration, including Google Authentication, Google
Cloud Firestore, API keys (Gemini Api Configuration), and other project configurations.

### 2. Routes

Contains the project's routes.

### 3. Controllers

Contains one separate controller file for each route.

For example, if the project has 3 routes, it has 3 controller files,
with one controller file corresponding to each route.

### 4. Services

Contains multiple service files organized into `PascalCase` route subfolders (`Services/User/`, `Services/BillData/`, `Services/BillCalculation/`, `Services/Prediction/`, `Services/Recommendation/`), with one dedicated `camelCase` service file per endpoint. Cross-endpoint reusable business logic lives in `Services/Shared/` (`billCalculator.py`, `modelInputHelper.py`, `mlModelLoader.py`).

### 5. Dependencies

Contains FastAPI route dependencies, including `verifyAuthToken.py` (Firebase ID token verification), `rateLimiter.py` (Redis Sliding Window Counter hybrid IP+email / IP+uid rate limiting and daily Gemini OCR cap), and `checkBillingCycle.py` (user-specific Pakistan-time billing-cycle check applied to gated routes).

### 6. Models

Contains Pydantic models and other database schema models, if needed.
Each route has one models file.

### 7. Utils

Contains helper and reusable functions used across the whole project.
This folder is independent of individual routes.

## 8. Tests

This folder contains tests for verifying the project's configuration and ensuring that it is set up correctly.

## 9. ML_Model

This folder contains the XGBoost machine learning model, the dataset used for training, a Google Colab Jupyter Notebook containing the complete model training pipeline, and the configuration required to load the trained model into the project.

# B. Project Naming Conventions

The project follows four naming conventions:

## 1. Camel Case (nameConventions):

Used for variable names, py file names and function names.

## 2. Pascal Case (NameConventions):

Used for project folder names and database collection names.

## 3. Snake Case (name_conventions):

Used for project configurations, such as database, authentication, and third-party service configurations.

## 4. Macro Case (NAME_CONVENTIONS):

Used for constant variables.

# C. Project Integrations

The project uses the following third-party integrations, each initialized via a lazy singleton (`get_firebase_app`/`get_auth`, `get_db`, `get_gemini_client`, and `get_redis`) and warmed up during FastAPI app `lifespan` startup:

# 1. Google Firebase Authentication:

Used for user authentication and Firebase ID token verification to secure protected backend endpoints.

# 2. Google Cloud Firestore:

Used for database configuration and integration with the Firestore database.

# 3. Google Gemini API:

Used for OCR-related functionality, including electricity meter reading extraction , electricity bill data extraction from bill and tariff rate extraction.

# 4. Redis:

Configured via `Configuration/redis_client.py` (`get_redis` / `close_redis`) over TCP for upcoming caching and application-level rate limiting, warmed up on app startup (non-blocking if unreachable) and closed on shutdown.

# D. Project Development Approach

## Environment & Security

Store all API keys, credentials, and sensitive configuration values in environment variables (.env).

Never hardcode API keys, secrets, or private configuration directly in the source code.

## Documentation Synchronization

Keep all project documentation aligned with the codebase at all times.

Whenever features are added, modified, or refactored, update the corresponding documentation files—including Endpoints.md, Database Schema.md, and Architecture.md as part of the same workflow.

## Incremental Endpoint Development

Build the backend strictly one endpoint at a time.

Follow a complete lifecycle for each endpoint before moving to the next:

Implement Endpoint X.

Test, verify, and review its behavior individually.

Proceed to Endpoint Y only after Endpoint X is confirmed working and reviewed.

## Dependency Management

When a new backend dependency is required, add it to requirements.txt and install it.

Explicitly report the newly installed package name and the reason it was added.

# E. Endpoints Documentation

Endpoints.md contains a section named Endpoints Architecture, which documents the architecture of each endpoint.

This section includes:

## Endpoint description.

## Endpoint execution flow.

Whenever an endpoint's implementation or functionality changes, the corresponding documentation in the Endpoints Architecture section must also be updated to reflect those changes.

Important: The Endpoints Architecture section must contain only endpoint descriptions and execution flows. Do not include any source code in this section.

# F. Caching

The backend uses a shared async Redis singleton configured in `Configuration/redis_client.py` (`get_redis` / `close_redis`) with the Cache-Aside pattern. All cached read and invalidation paths are fail-open (Redis errors are logged as warnings and requests seamlessly fall back to Firestore), missing documents (`None`) and error states are never cached, and Firestore timestamp fields are normalized to ISO strings in the service layer so cache hits and cache misses return identical formats.

## 1. TariffRates

Global active electricity tariff slabs and charges shared across all users, stored under the Redis key `tariff_rates:{tariff_data_document_id}` with a 24-hour (`86,400` seconds) TTL in `Services/BillCalculation/getTariffRatesService.py`.

### Read Operations

All tariff-reading flows across the backend (`GET /bill-calculation/get-tariffrates`, `POST /bill-calculation`, `POST /bill-calculation/meter-reading`, `POST /bill-data/months-cycle-data/manual`, `POST /bill-data/months-cycle-data/image`, `GET /ml-model`, and `GET /smart-recommendation`) call `getTariffRates()`. It checks Redis first and returns the deserialized payload on a cache hit. On a cache miss (or Redis read failure), it fetches the document from the Firestore `TariffRates` collection, normalizes timestamp fields to ISO strings, writes the JSON payload to Redis with the 24-hour TTL (fail-open), and returns the data.

### Write / Invalidation Operations

Tariff rates are updated by the daily scheduler (`TariffDataExtraction/tariffDataScheduler.py` calling `extractTariffRates` in `TariffDataExtraction/extractTariffData.py`) following the "Update DB first, then Delete Cache" pattern. Firestore is updated first; only after the Firestore write succeeds does it call `invalidateTariffRatesCache()` to delete `tariff_rates:{tariff_data_document_id}` from Redis.

## 2. BillData

User-specific electricity bill profile, meter readings, status, and monthly billing history, stored under the Redis key `bill_data:{uid}` with a 6-hour (`21,600` seconds) TTL in `Services/BillData/getBillDataService.py`.

### Read Operations

Pure read flows (`Dependencies/checkBillingCycle.py` across all 11 gated endpoints, `GET /bill-data/get-bill-data`, `GET /ml-model`, and `GET /smart-recommendation`) call `getBillData(uid)` using Cache-Aside: check Redis first, return on cache hit, or fetch `BillData/{uid}` from Firestore on a miss, normalize timestamps to ISO strings, cache the result for 6 hours, and return it. Read-modify-write mutation flows (`POST /bill-calculation`, `POST /bill-calculation/meter-reading`, `POST /bill-data?oneYearPassed=true`, `POST /bill-data/months-cycle-data/manual`, `POST /bill-data/months-cycle-data/image`, and `DELETE /bill-calculation/{docId}`) bypass Redis via `bypassCache=True` (or direct `getDoc`) so calculations and updates never rely on potentially stale cached data.

### Write / Invalidation Operations

All `BillData` mutation paths follow the "Update DB first, then Delete Cache" pattern by calling `invalidateBillDataCache(uid)` only after the Firestore write or batch commit succeeds: `saveBillData` and `replaceBillData` (`POST /bill-data`), `applyManualCycleUpdate` (`POST /bill-data/months-cycle-data/manual` and `POST /bill-data/months-cycle-data/image`), `persistBillCalculation` / `updateBillStatus` / `updateMonthlyRunningUnits` (`POST /bill-calculation` and `POST /bill-calculation/meter-reading`), and `deleteReading` (`DELETE /bill-calculation/{docId}` when `BillData` is rolled back).

## 3. ModelInputs

User-specific household and appliance parameters used by the XGBoost bill prediction model, stored under the Redis key `model_inputs:{uid}` with a 24-hour (`86,400` seconds) TTL in `Services/Shared/modelInputHelper.py`.

### Read Operations

`GET /ml-model` calls `getModelInput(uid)`. It checks Redis first and returns the cached document on a hit. On a cache miss (or Redis read failure), it fetches `ModelInputs/{uid}` from Firestore, normalizes timestamp fields to ISO strings, writes the JSON payload to Redis with the 24-hour TTL (fail-open), and returns the data.

### Write / Invalidation Operations

Both `ModelInputs` write paths follow the "Update DB first, then Delete Cache" pattern: `saveModelInput` (`POST /ml-model/set-model-input`) and `mergeModelInput` (`PUT /ml-model/update-model-input`) write to Firestore first and immediately call `invalidateModelInputCache(uid)` to delete `model_inputs:{uid}` from Redis.

# G. Rate Limiting

## 1. Overview & Execution Flow

Application-level rate limiting is implemented in `Dependencies/rateLimiter.py` using the shared async Redis singleton (`Configuration/redis_client.py`) and applied across all 17 API endpoints, including the root health-check endpoint `GET /` (IP-only).

- **Algorithm:** Atomic Redis Lua **Sliding Window Counter** using time-bucketed keys (`rl:{group}:{dimension}:{bucket}:{identifier}`) with a TTL of `2 * windowSeconds`. Each check computes the weighted previous-window count plus current-window count in a single atomic round-trip and rejects requests without incrementing the counter when the limit would be exceeded.
- **Identification Strategy:** Hybrid **IP + email** for User/Auth routes (with case-insensitive, whitespace-trimmed email normalization) and **IP + uid** for all authenticated non-auth routes. The root health-check endpoint `GET /` uses **IP-only** limiting. Exceeding either the IP limit or the user/email limit blocks the request.
- **Execution Order:** On all 11 billing-cycle-gated routes, rate limiting executes **before** `checkBillingCycle` so throttled or expired users are blocked immediately with HTTP `429`. On Gemini OCR routes, short-window `IP` and `uid` checks execute **before** the secondary daily OCR cap so short bursts do not consume the user's daily scan quota.
- **Client IP Handling:** IPv4-only — scans `X-Forwarded-For` (falling back to `request.client.host`) for the first valid IPv4 address, unwrapping IPv4-mapped IPv6 (`::ffff:x.x.x.x`) and mapping `::1` to `127.0.0.1`. For pure IPv6 clients with no IPv4 address, the IP check is skipped while `uid`/`email` and daily OCR limits remain enforced.
- **Fail-Open Behavior:** Any Redis error during a rate-limit check is logged as a warning and the request is allowed to proceed so temporary Redis outages do not disrupt API availability.
- **Limit-Exceeded Response (`429`):** Blocked requests raise `AppHTTPException` with HTTP `429 Too Many Requests`, `displayUi=True`, a user-friendly message, and a `Retry-After` response header indicating the remaining seconds in the current window.

## 2. Rate-Limiting Groups

Each group shares its Redis counters across all endpoints belonging to that group:

### 1. User / Auth (`auth`)
- **Endpoints:** `POST /user/add-credentials`, `GET /user/{email}`
- **Counter Scope & Strategy:** Shared across the group; hybrid `IP + email`
- **Limits (60-second window):** `5` requests per minute per `email`, `15` requests per minute per `IP`

### 2. Bill Data & Cycle Updates (`bill_data`)
- **Endpoints:** `POST /bill-data`, `POST /bill-data/months-cycle-data/image`, `POST /bill-data/months-cycle-data/manual`
- **Counter Scope & Strategy:** Shared across the group; hybrid `IP + uid`
- **Limits (120-second window):** `5` requests per 2 minutes per `uid`, `15` requests per 2 minutes per `IP`

### 3. Data Reads (`data_reads`)
- **Endpoints:** `GET /bill-data/get-bill-data`, `GET /bill-calculation/get-readings`, `GET /bill-calculation/get-tariffrates`, `GET /bill-calculation/{docId}`
- **Counter Scope & Strategy:** Shared across the group; hybrid `IP + uid`
- **Limits (60-second window):** `15` requests per minute per `uid`, `45` requests per minute per `IP`

### 4. Bill Calculation & Meter OCR (`bill_calc`)
- **Endpoints:** `POST /bill-calculation`, `POST /bill-calculation/meter-reading`, `DELETE /bill-calculation/{docId}`
- **Counter Scope & Strategy:** Shared across the group; hybrid `IP + uid`
- **Limits (60-second window):** `5` requests per minute per `uid`, `15` requests per minute per `IP`

### 5. Model Inputs Mutations (`model_inputs`)
- **Endpoints:** `POST /ml-model/set-model-input`, `PUT /ml-model/update-model-input`
- **Counter Scope & Strategy:** Shared across the group; hybrid `IP + uid`
- **Limits (60-second window):** `5` requests per minute per `uid`, `15` requests per minute per `IP`

### 6. ML & Smart Recommendations (`ml_recs`)
- **Endpoints:** `GET /smart-recommendation`, `GET /ml-model`
- **Counter Scope & Strategy:** Shared across the group; hybrid `IP + uid`
- **Limits (60-second window):** `10` requests per minute per `uid`, `30` requests per minute per `IP`

### 7. Health (`health`)
- **Endpoints:** `GET /`
- **Counter Scope & Strategy:** IP-only (public, unauthenticated)
- **Limits (60-second window):** `60` requests per minute per `IP`

## 3. Secondary Daily Gemini OCR Cap (`ocr_daily`)

- **Endpoints:** `POST /bill-data`, `POST /bill-data/months-cycle-data/image`, `POST /bill-calculation/meter-reading`
- **Counter Scope & Strategy:** Shared cross-group counter per `uid`
- **Limit (86,400-second window):** `25` requests per 24 hours per `uid`, returning HTTP `429` (`displayUi=True`, `Retry-After`) with a daily-limit message when exceeded.
