# Services/BillData/setBillDataService.py
from datetime import date, datetime, timezone
from typing import Any

from Models.billDataModels import BillData
from Services.Shared.billCalculator import LIFELINE_THRESHOLD, PROTECTED_THRESHOLD
from Configuration.firestore_client import get_db
from Services.BillData.getBillDataService import invalidateBillDataCache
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
            "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill."
        )

    try:
        billDt = datetime.strptime(billMonthStr.strip(), "%b %Y")
    except ValueError:
        return False, "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill."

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
            f"This bill is from {billMonthStr}. Please upload your {date(expectedYear, expectedMonth, 1).strftime('%b %Y')} bill to continue."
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
        return False, "Unable to verify this bill image. Please upload a valid, clearly visible electricity bill."

    if status == "Lifeline":
        if meterPhase != "Single Phase":
            return False, (
                f"The Lifeline category is only available for single-phase meters, and yours is {meterPhase}."
            )

        units12 = _firstNUnits(previousReadings, 12)
        if len(units12) < 12:
            return False, (
                f"We need 12 months of readings to verify Lifeline status, but only {len(units12)} months are available."
            )

        offenders = [(i, u) for i, u in enumerate(units12) if u > LIFELINE_THRESHOLD]
        if offenders:
            monthNames = [r.get("month") for r in previousReadings[:12]]
            bad = ", ".join(f"{monthNames[i]} = {u} units" for i, u in offenders)
            return False, (
                f"You aren't eligible for Lifeline status because monthly usage went over {LIFELINE_THRESHOLD} units in: {bad}."
            )

    elif status == "Protected":
        units6 = _firstNUnits(previousReadings, 6)
        if len(units6) < 6:
            return False, (
                f"We need 6 months of readings to verify Protected status, but only {len(units6)} months are available."
            )

        offenders = [(i, u) for i, u in enumerate(units6) if u > PROTECTED_THRESHOLD]
        if offenders:
            monthNames = [r.get("month") for r in previousReadings[:6]]
            bad = ", ".join(f"{monthNames[i]} = {u} units" for i, u in offenders)
            return False, (
                f"You aren't eligible for Protected status because monthly usage went over {PROTECTED_THRESHOLD} units in: {bad}."
            )

    elif status == "Not Protected":
        units6 = _firstNUnits(previousReadings, 6)
        if len(units6) < 6:
            return False, (
                f"We need 6 months of readings to verify Not Protected status, but only {len(units6)} months are available."
            )

        hasHighMonth = any(u > PROTECTED_THRESHOLD for u in units6)
        if not hasHighMonth:
            return False, (
                f"Your usage stayed within {PROTECTED_THRESHOLD} units over the last 6 months, so your connection appears to qualify for Protected status."
            )

    else:
        return False, (
            f"We didn't recognize '{status}' as a consumer category. Please pick Lifeline, Protected, or Not Protected to continue."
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

    doc = userBillData.model_dump()
    doc["updatedAt"] = datetime.now(timezone.utc)
    await setDoc("BillData", uid, doc)
    await invalidateBillDataCache(uid)
    return True, ""


async def replaceBillData(uid: str, userBillData: BillData) -> None:
    db = get_db()
    billRef = db.collection("BillData").document(uid)

    readingRefs = [
        doc.reference
        async for doc in db.collection("Readings").where("uid", "==", uid).stream()
    ]

    doc = userBillData.model_dump()
    doc["updatedAt"] = datetime.now(timezone.utc)
    batch = db.batch()
    batch.set(billRef, doc)
    ops = 1
    for ref in readingRefs:
        if ops >= 450:
            await batch.commit()
            batch = db.batch()
            ops = 0
        batch.delete(ref)
        ops += 1
    await batch.commit()
    await invalidateBillDataCache(uid)
