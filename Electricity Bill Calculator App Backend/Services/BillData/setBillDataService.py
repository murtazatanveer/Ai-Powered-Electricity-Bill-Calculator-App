# Services/BillData/setBillDataService.py
from datetime import date, datetime
from typing import Any

from Models.billDataModels import BillData
from Services.Shared.billCalculator import LIFELINE_THRESHOLD, PROTECTED_THRESHOLD
from Utils.firestoreHelpers import docExists, setDoc


# ─────────────────────────────────────────────────────────────
# Bill month validation
# ─────────────────────────────────────────────────────────────
def validateBillMonth(billData: dict[str, Any]) -> tuple[bool, str]:
    """
    Validate that the bill is for the expected current or previous month.
    Returns (isValid, errorMessage). If valid, errorMessage is empty.
    """
    currentBill = billData.get("currentBillDetails") or {}
    billMonthStr = currentBill.get("month")
    readingDate = billData.get("readingDate")

    if not billMonthStr or readingDate is None:
        return False, (
            "Invalid bill image. Please upload a valid electricity bill image."
        )

    try:
        billDt = datetime.strptime(billMonthStr.strip(), "%b %Y")
    except ValueError:
        return False, "Invalid bill image. Please upload a valid electricity bill image."

    today = date.today()

    if today.day > int(readingDate):
        expectedYear = today.year
        expectedMonth = today.month
    else:
        if today.month == 1:
            expectedYear = today.year - 1
            expectedMonth = 12
        else:
            expectedYear = today.year
            expectedMonth = today.month - 1

    if billDt.year != expectedYear or billDt.month != expectedMonth:
        return False, (
            f"This bill is for {billMonthStr}, but we need your latest bill for {expectedMonth:02d}/{expectedYear}. Please upload a recent electricity bill image to continue."
        )

    return True, ""


# ─────────────────────────────────────────────────────────────
# Status / phase / consumption validation
# ─────────────────────────────────────────────────────────────
def _firstNUnits(readings: list[dict], n: int) -> list[float]:
    return [
        float(r.get("units", 0))
        for r in readings[:n]
        if isinstance(r.get("units"), (int, float))
    ]


def validateStatusRules(
    billData: dict[str, Any],
    status: str,
    meterPhase: str,
) -> tuple[bool, str]:
    """
    Validate consumption pattern based on status:
      - Lifeline       : single-phase AND 12 months each ≤ 100 units
      - Protected      : 6 months each ≤ 200 units
      - Not Protected  : at least ONE of last 6 months > 200 units

    Returns (isValid, errorMessage).
    """
    previousReadings = list(billData.get("previousReadings") or [])
    currentBill = billData.get("currentBillDetails")
    if currentBill:
        previousReadings.insert(0, currentBill)

    if not previousReadings:
        return False, "Invalid bill image. Please upload a valid electricity bill image."

    if status == "Lifeline":
        if meterPhase != "Single Phase":
            return False, (
                f"Lifeline consumers must have a single-phase meter. Your meter is {meterPhase}."
            )

        units12 = _firstNUnits(previousReadings, 12)
        if len(units12) < 12:
            return False, (
                f"12 months of readings are required for Lifeline validation. Only {len(units12)} months available."
            )

        offenders = [(i, u) for i, u in enumerate(units12) if u > LIFELINE_THRESHOLD]
        if offenders:
            monthNames = [r.get("month") for r in previousReadings[:12]]
            bad = ", ".join(f"{monthNames[i]} = {u} units" for i, u in offenders)
            return False, (
                f"You are not eligible for the Lifeline category because your monthly consumption exceeded {LIFELINE_THRESHOLD} units in the following months: {bad}."
            )

    elif status == "Protected":
        units6 = _firstNUnits(previousReadings, 6)
        if len(units6) < 6:
            return False, (
                f"Protected category eligibility requires 6 months of electricity readings. Only {len(units6)} months are available."
            )

        offenders = [(i, u) for i, u in enumerate(units6) if u > PROTECTED_THRESHOLD]
        if offenders:
            monthNames = [r.get("month") for r in previousReadings[:6]]
            bad = ", ".join(f"{monthNames[i]} = {u} units" for i, u in offenders)
            return False, (
                f"You are not eligible for the Protected category because your monthly electricity usage exceeded {PROTECTED_THRESHOLD} units in one or more of the last 6 months: {bad}."
            )

    elif status == "Not Protected":
        units6 = _firstNUnits(previousReadings, 6)
        if len(units6) < 6:
            return False, (
                f"Not Protected category eligibility requires 6 months of electricity readings. Only {len(units6)} months are available."
            )

        hasHighMonth = any(u > PROTECTED_THRESHOLD for u in units6)
        if not hasHighMonth:
            return False, (
                f"Your electricity consumption has not exceeded {PROTECTED_THRESHOLD} units in any of the last 6 months. Based on this usage, your connection appears to qualify for the Protected category."
            )

    else:
        return False, (
            f"Invalid consumer status: {status}. Please select Lifeline, Protected, or Not Protected."
        )

    return True, ""


# ─────────────────────────────────────────────────────────────
# Firestore persistence
# ─────────────────────────────────────────────────────────────
async def billDataExists(uid: str) -> bool:
    return await docExists("BillData", uid)


async def saveBillData(uid: str, userBillData: BillData) -> tuple[bool, str]:
    if await docExists("BillData", uid):
        return False, "Bill Data Already Exists"

    await setDoc("BillData", uid, userBillData.model_dump())
    return True, ""
