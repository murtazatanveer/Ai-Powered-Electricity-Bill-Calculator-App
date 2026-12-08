# Firestore Database Schema

## Collection Relationships & Document IDs

| Collection    | Document ID                | Relationship to `Users` | Linking Mechanism                                               |
| ------------- | -------------------------- | ----------------------- | --------------------------------------------------------------- |
| `Users`       | `{uid}` (Firebase Auth)    | Primary entity          | Document ID matches the Firebase Authentication user `uid`.     |
| `BillData`    | `{uid}` (Firebase Auth)    | 1-to-1                  | Shares the exact same `{uid}` document ID as `Users`.           |
| `ModelInputs` | `{uid}` (Firebase Auth)    | 1-to-1                  | Shares the exact same `{uid}` document ID as `Users`.           |
| `Readings`    | Auto-generated (`auto-ID`) | 1-to-many               | Linked to `Users` via the `uid` field stored in each document.  |
| `TariffRates` | Single fixed document      | Global (shared)         | Standalone configuration document not tied to individual users. |

---

## 1. Users

- **Document ID:** `{uid}` (created by Firebase Authentication during registration)
- **Relationships:** Primary user entity (`1-to-1` with `BillData` and `ModelInputs`; `1-to-many` with `Readings`)

Stores basic account information for registered users.

| Field      | Type   | Description                      |
| ---------- | ------ | -------------------------------- |
| `email`    | String | User's registered email address. |
| `fullName`  | String    | User's full name.                                   |
| `createdAt` | Timestamp | UTC date and time when the user document was created. |

---

## 2. BillData

- **Document ID:** `{uid}` (same as the corresponding `Users` document ID)
- **Relationships:** `1-to-1` with `Users` (each user has at most one `BillData` document)

Stores the user's electricity bill profile, meter details, and historical billing records.

| Field                 | Type    | Description                                                                          |
| --------------------- | ------- | ------------------------------------------------------------------------------------ |
| `billingHistory`      | Array\<Map\> | Monthly billing history. Each map entry contains `month`, `bill`, and `units`.       |
| `consumerId`          | String  | Consumer ID printed on the electricity bill (digits-only, preserving leading zeros). |
| `consumerName`        | String  | Consumer name printed on the electricity bill.                                       |
| `disco`               | String  | Electricity distribution company (e.g., IESCO, PESCO, LESCO).                        |
| `meterPhase`          | String  | Meter phase type (e.g., single phase or three phase).                                |
| `monthlyRunningUnits` | Integer | User's monthly running consumed units.                                               |
| `readingDate`         | Integer | Meter reading day of the month (`1`–`31`).                                           |
| `status`              | String  | Consumer tariff status (`Lifeline`, `Protected`, or `Not Protected`).                |
| `unitsPresentReading` | Integer   | Previous month's present meter reading.                                              |
| `updatedAt`           | Timestamp | UTC date and time when the `BillData` document was last created or updated.          |

---

## 3. Readings

- **Document ID:** Auto-generated unique ID by Firestore
- **Relationships:** `1-to-many` with `Users` (each user can have multiple reading documents, linked via the `uid` field)

Stores calculated electricity bills and itemized breakdowns for each submitted meter reading.

| Field                | Type      | Description                                                                                                                 |
| -------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------- |
| `billBreakDown`      | Map       | Itemized bill charges: `FPA`, `GST`, `QTA`, `costOfElectricity`, `electricityDuty`, `fcSurcharge`, `fixedCharges`, `tvFee`. |
| `consumedUnits`      | Integer   | Consumed units calculated for the current billing period.                                                                   |
| `createdAt`          | Timestamp | Date and time when the reading record was created.                                                                          |
| `previousStatus`     | String    | User's tariff status prior to this reading.                                                                                 |
| `status`             | String    | User's tariff status after this reading.                                                                                    |
| `statusUpdated`      | Boolean   | Indicates whether the user's tariff status changed with this reading.                                                       |
| `slabWiseEnergyCost` | Array\<Map\> | Breakdown of energy charges per tariff slab. Each map contains `slabType` (`String`), `units` (`Integer`), `ratePerUnit` (`Double`), and `cost` (`Double`). |
| `totalBill`          | Double    | Final calculated total bill amount.                                                                                         |
| `uid`                | String    | Firebase Authentication user UID linking the reading to a user.                                                             |

---

## 4. TariffRates

- **Document ID:** Single active tariff configuration document
- **Relationships:** Global / shared across all users

Stores public electricity tariff rates. This collection contains a single document holding the active tariff rate configuration.

| Field         | Type         | Description                                                                                                                                                                                    |
| ------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`     | String       | Extraction status message (e.g., `"Tariff Rates Fetched"`).                                                                                                                                    |
| `lifeline`    | Array\<Map\> | Lifeline tariff slabs (`type`: `"upto50"`, `"above50"`). Each slab map contains `type` (`String`), `fixedCharges` (`Double`), and `applicableCharges` (`Double`).                              |
| `protected`   | Array\<Map\> | Protected tariff slabs (`type`: `"below100"`, `"above100"`). Each slab map contains `type` (`String`), `fixedCharges` (`Double`), and `applicableCharges` (`Double`).                          |
| `unprotected` | Array\<Map\> | Unprotected tariff slabs (`type`: `"below100"`, `"below200"`, `"below300"`, `"below400"`, `"below500"`, `"below600"`, `"below700"`, `"above700"`). Each slab map contains `type` (`String`), `fixedCharges` (`Double`), and `applicableCharges` (`Double`). |
| `updatedAt`   | Timestamp    | UTC server timestamp (`firestore.SERVER_TIMESTAMP`) of the last tariff update.                                                                                                                 |

---

## 5. ModelInputs

- **Document ID:** `{uid}` (same as the corresponding `Users` document ID)
- **Relationships:** `1-to-1` with `Users` (each user has at most one `ModelInputs` document)

Stores user-specific appliance and household parameters required as inputs for the ML prediction model.

> **Naming Note:** Feature fields intentionally use `Title_Snake_Case` to match the exact column names expected by the trained XGBoost model.

| Field              | Type    | Description                              |
| ------------------ | ------- | ---------------------------------------- |
| `AC_Units`         | Integer | Number of air conditioning units.        |
| `Area_Type`        | String  | Residential area classification.         |
| `Fan_Count`        | Integer | Number of fans.                          |
| `Household_Size`   | Integer | Total number of people in the household. |
| `Light_Count`      | Integer | Number of lights.                        |
| `Other_Appliances` | Integer | Count of other electrical appliances.    |
| `Refrigerator`     | Integer | Number of refrigerators.                 |
| `Rooms`            | Integer | Number of rooms in the house.            |
| `TV_Count`         | Integer | Number of televisions.                   |
| `Tariff_Category`  | String  | Applicable electricity tariff category.  |
| `Temperature_C`    | Double  | Ambient temperature in degrees Celsius.  |
| `Washing_Machine`  | Integer   | Number of washing machines.                                            |
| `updatedAt`        | Timestamp | UTC date and time when the `ModelInputs` document was last updated.    |

---

## 6. Firestore Indexes

### Automatic Single-Field Indexes

- **Collection Scope:** Enabled for `Ascending`, `Descending`, and `Arrays` queries across all collections.
- **Collection Group Scope:** Disabled for `Ascending`, `Descending`, and `Arrays`.
- **Exemptions:** None configured.

### Composite Indexes

- **Collection:** `Readings`
- **Status:** Enabled
- **Query Scope:** Collection
- **Fields Indexed:**
  - `uid` — Ascending
  - `createdAt` — Descending
  - `__name__` — Descending
- **Query Purpose:** Retrieves a user's reading history filtered by `uid` and sorted newest-first.
