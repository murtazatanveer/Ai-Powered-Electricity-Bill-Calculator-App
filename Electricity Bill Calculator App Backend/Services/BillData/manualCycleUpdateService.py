# Services/BillData/manualCycleUpdateService.py
from datetime import datetime, timezone
from typing import Any

from Services.BillData.getBillDataService import invalidateBillDataCache
from Utils.firestoreHelpers import updateDoc
from Models.billDataModels import ManualMonthCycleEntry
from Services.Shared.billCalculator import (
    LIFELINE_THRESHOLD,
    PROTECTED_THRESHOLD,
    calculateBill,
    decideNewStatus,
)

MAX_BILLING_HISTORY_MONTHS = 12


def _extractUnits(billingHistory: list[dict[str, Any]], count: int) -> list[int]:
    units: list[int] = []
    for entry in billingHistory[:count]:
        val = entry.get("units") if isinstance(entry, dict) else None
        if isinstance(val, (int, float)):
            units.append(int(val))
    return units


def resolveStatusFromHistory(
    billingHistory: list[dict[str, Any]],
    meterPhase: str,
    currentStatus: str,
) -> str:
    """Recalculate consumer tariff status from newest-first billingHistory."""
    units12 = _extractUnits(billingHistory, 12)
    if (
        meterPhase == "Single Phase"
        and len(units12) >= 12
        and all(u <= LIFELINE_THRESHOLD for u in units12)
    ):
        return "Lifeline"

    units6 = _extractUnits(billingHistory, 6)
    if len(units6) >= 6:
        if all(u <= PROTECTED_THRESHOLD for u in units6):
            return "Protected"
        return "Not Protected"

    latestUnits = units6[0] if units6 else 0
    return decideNewStatus(currentStatus, latestUnits) or currentStatus


def buildUpdatedCycleData(
    billData: dict[str, Any],
    entries: list[ManualMonthCycleEntry],
    requiredMonths: list[str],
    tariffData: dict[str, Any],
) -> tuple[dict[str, Any] | None, str | None]:
    """
    Validate submitted missing months & sequential meter readings, compute each month's
    consumed units, status, and bill, and return (updateFields, None) or (None, errorMsg).
    """
    incomingMonths = [entry.month for entry in entries]
    if len(incomingMonths) != len(set(incomingMonths)):
        return None, "Looks like the same month was entered more than once. Please check your entries and try again."

    if len(incomingMonths) != len(requiredMonths) or set(incomingMonths) != set(requiredMonths):
        expectedStr = ", ".join(requiredMonths)
        return None, (
            f"The months you entered don't match what's missing. Please submit readings for: {expectedStr}."
        )

    entryByMonth = {entry.month: entry for entry in entries}

    unitsPresentReading = billData.get("unitsPresentReading")
    monthlyRunningUnits = billData.get("monthlyRunningUnits")
    if unitsPresentReading is None or monthlyRunningUnits is None:
        return None, "Stored bill data is missing meter reading baseline values."

    unitsPresentReading = int(unitsPresentReading)
    monthlyRunningUnits = int(monthlyRunningUnits)

    # Validate sequential readings oldest -> newest before computing bills
    minAllowed = max(monthlyRunningUnits, unitsPresentReading)
    for idx, month in enumerate(requiredMonths):
        reading = entryByMonth[month].units
        if reading < minAllowed:
            if idx == 0:
                return None, (
                    f"The reading you entered for {month} ({reading}) is lower than your last saved reading ({minAllowed}). Please double-check and try again."
                )
            prevMonth = requiredMonths[idx - 1]
            return None, (
                f"The reading you entered for {month} ({reading}) is lower than your {prevMonth} reading ({minAllowed}). Please double-check and try again."
            )
        minAllowed = reading

    runningHistory = list(billData.get("billingHistory") or [])
    meterPhase = str(billData.get("meterPhase") or "")
    runningStatus = str(billData.get("status") or "Not Protected")

    prevStartReading = unitsPresentReading
    addedEntries: list[dict[str, Any]] = []

    for month in requiredMonths:
        closingReading = entryByMonth[month].units
        consumedUnits = closingReading - prevStartReading
        prevStartReading = closingReading

        newEntry: dict[str, Any] = {
            "month": month,
            "units": consumedUnits,
            "bill": 0,
        }
        runningHistory.insert(0, newEntry)

        runningStatus = resolveStatusFromHistory(runningHistory, meterPhase, runningStatus)
        billResult = calculateBill(
            units=consumedUnits,
            status=runningStatus,
            tariffData=tariffData,
            fpaRate=0.0,
            qtaRate=0.0,
        )
        newEntry["bill"] = int(round(billResult["totalBill"]))
        addedEntries.append(newEntry)

    latestClosingReading = entryByMonth[requiredMonths[-1]].units
    trimmedHistory = runningHistory[:MAX_BILLING_HISTORY_MONTHS]

    return {
        "updateFields": {
            "billingHistory": trimmedHistory,
            "unitsPresentReading": latestClosingReading,
            "monthlyRunningUnits": latestClosingReading,
            "status": runningStatus,
        },
        "addedEntries": addedEntries,
    }, None


async def applyManualCycleUpdate(uid: str, updateFields: dict[str, Any]) -> None:
    """Update BillData/{uid} while preserving existing Readings documents."""
    await updateDoc("BillData", uid, {**updateFields, "updatedAt": datetime.now(timezone.utc)})
    await invalidateBillDataCache(uid)
