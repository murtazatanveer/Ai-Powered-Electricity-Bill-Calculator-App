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

Contains FastAPI route dependencies, including `verifyAuthToken.py` (Firebase ID token verification) and `checkBillingCycle.py` (user-specific Pakistan-time billing-cycle check applied to gated routes).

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

The project uses the following third-party integrations, each initialized via a lazy singleton (`get_firebase_app`/`get_auth`, `get_db`, and `get_gemini_client`) and warmed up during FastAPI app `lifespan` startup:

# 1. Google Firebase Authentication:

Used for user authentication and Firebase ID token verification to secure protected backend endpoints.

# 2. Google Cloud Firestore:

Used for database configuration and integration with the Firestore database.

# 3. Google Gemini API:

Used for OCR-related functionality, including electricity meter reading extraction , electricity bill data extraction from bill and tariff rate extraction.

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
