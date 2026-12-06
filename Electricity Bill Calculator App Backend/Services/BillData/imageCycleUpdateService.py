# Services/BillData/imageCycleUpdateService.py
import json
from typing import Any

from Prompts.billCycleExtractionPrompt import BILL_CYCLE_EXTRACTION_PROMPT
from Services.BillData.manualCycleUpdateService import (
    MAX_BILLING_HISTORY_MONTHS,
    resolveStatusFromHistory,
)
from Services.Shared.billCalculator import calculateBill


def buildImageCyclePrompt(requiredMonths: list[str]) -> str:
    """Inject the required missing months JSON array without altering literal braces."""
    return BILL_CYCLE_EXTRACTION_PROMPT.replace(
        "{missingMonths}", json.dumps(requiredMonths)
    )


def buildUpdatedCycleDataFromImage(
    billData: dict[str, Any],
    monthsData: Any,
    requiredMonths: list[str],
    tariffData: dict[str, Any],
) -> tuple[dict[str, Any] | None, str | None]:
    """
    Validate Gemini-extracted monthly consumed units against requiredMonths,
    recalculate status & bill per month, update unitsPresentReading & monthlyRunningUnits,
    and return (result, None) or (None, errorMessage).
    """
    if not isinstance(monthsData, list) or not monthsData:
        return None, "Invalid bill image. Could not extract required billing months."

    unitsByMonth: dict[str, int] = {}
    for item in monthsData:
        if not isinstance(item, dict):
            return None, "Invalid bill image. Extracted month entry is malformed."

        rawMonth = item.get("month")
        rawUnits = item.get("units")
        if not isinstance(rawMonth, str) or not rawMonth.strip():
            return None, "Invalid bill image. Missing month name in extracted data."
        if isinstance(rawUnits, bool) or not isinstance(rawUnits, int) or rawUnits < 0:
            return None, f"Invalid bill image. Invalid units value for {rawMonth.strip()}."

        monthName = rawMonth.strip()
        if monthName in unitsByMonth:
            return None, "Invalid bill image. Duplicate months found in extracted data."
        unitsByMonth[monthName] = rawUnits

    if len(unitsByMonth) != len(requiredMonths) or set(unitsByMonth.keys()) != set(requiredMonths):
        expectedStr = ", ".join(requiredMonths)
        return None, (
            f"Uploaded bill does not contain all required missing months. "
            f"Expected: {expectedStr}."
        )

    existingUnitsPresent = billData.get("unitsPresentReading")
    if existingUnitsPresent is None:
        return None, "Stored bill data is missing meter reading baseline values."

    runningHistory = list(billData.get("billingHistory") or [])
    meterPhase = str(billData.get("meterPhase") or "")
    runningStatus = str(billData.get("status") or "Not Protected")

    addedEntries: list[dict[str, Any]] = []
    totalConsumed = 0

    for month in requiredMonths:
        consumedUnits = unitsByMonth[month]
        totalConsumed += consumedUnits

        # Resolve status using this month's units before calculating the bill
        candidateHistory = [{"month": month, "units": consumedUnits, "bill": 0}] + runningHistory
        runningStatus = resolveStatusFromHistory(candidateHistory, meterPhase, runningStatus)

        billResult = calculateBill(
            units=consumedUnits,
            status=runningStatus,
            tariffData=tariffData,
            fpaRate=0.0,
            qtaRate=0.0,
        )
        completedEntry: dict[str, Any] = {
            "month": month,
            "units": consumedUnits,
            "bill": int(round(billResult["totalBill"])),
        }
        runningHistory.insert(0, completedEntry)
        addedEntries.append(completedEntry)

    newUnitsPresentReading = int(existingUnitsPresent) + totalConsumed
    trimmedHistory = runningHistory[:MAX_BILLING_HISTORY_MONTHS]

    return {
        "updateFields": {
            "billingHistory": trimmedHistory,
            "unitsPresentReading": newUnitsPresentReading,
            "monthlyRunningUnits": newUnitsPresentReading,
            "status": runningStatus,
        },
        "addedEntries": addedEntries,
    }, None
