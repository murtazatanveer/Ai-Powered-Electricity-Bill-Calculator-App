# Firestore Database Schema

## 1. Users

Stores basic account information for registered users.

| Field      | Type   | Description                      |
| ---------- | ------ | -------------------------------- |
| `email`    | String | User's registered email address. |
| `fullName` | String | User's full name.                |

## 2. BillData

Stores the user's electricity bill profile, meter details, and historical billing records.

| Field                 | Type         | Description                                                                    |
| --------------------- | ------------ | ------------------------------------------------------------------------------ |
| `billingHistory`      | Array\<Map\> | Monthly billing history. Each map entry contains `month`, `bill`, and `units`. |
| `consumerId`          | String       | Consumer ID printed on the electricity bill (digits-only, preserving leading zeros). |
| `consumerName`        | String       | Consumer name printed on the electricity bill.                                 |
| `disco`               | String       | Electricity distribution company (e.g., IESCO, PESCO, LESCO).                  |
| `meterPhase`          | String       | Meter phase type (e.g., single phase or three phase).                          |
| `monthlyRunningUnits` | Integer      | User's monthly running consumed units.                                         |
| `readingDate`         | Integer      | Bill reading date provided by the user.                                        |
| `status`              | String       | Consumer tariff status (`Lifeline`, `Protected`, or `Not Protected`).          |
| `unitsPresentReading` | Integer      | Previous month's present meter reading.                                        |

## 3. Readings

Stores calculated electricity bills and itemized breakdowns for each submitted meter reading.

| Field                | Type      | Description                                                                                                                  |
| -------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `billBreakDown`      | Map       | Itemized bill charges: `FPA`, `GST`, `QTA`, `costOfElectricity`, `electricityDuty`, `fcSurcharge`, `fixedCharges`, `tvFee`. |
| `consumedUnits`      | Integer   | Consumed units calculated for the current billing period.                                                                    |
| `createdAt`          | Timestamp | Date and time when the reading record was created.                                                                           |
| `previousStatus`     | String    | User's tariff status prior to this reading.                                                                                  |
| `status`             | String    | User's tariff status after this reading.                                                                                     |
| `statusUpdated`      | Boolean   | Indicates whether the user's tariff status changed with this reading.                                                        |
| `slabWiseEnergyCost` | Array     | Breakdown of energy charges per tariff slab.                                                                                 |
| `totalBill`          | Double    | Final calculated total bill amount.                                                                                          |
| `uid`                | String    | Firebase Authentication user UID.                                                                                            |

## 4. TariffRates

Stores public electricity tariff rates. This collection contains a single document holding the active tariff rate configuration.

## 5. ModelInputs

Stores user-specific appliance and household parameters required as inputs for the ML prediction model.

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
| `Washing_Machine`  | Integer | Number of washing machines.              |
