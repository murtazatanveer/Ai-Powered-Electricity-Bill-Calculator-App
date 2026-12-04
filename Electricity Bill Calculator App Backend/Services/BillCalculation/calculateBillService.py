# Services/BillCalculation/calculateBillService.py
from datetime import datetime, timezone

from Configuration.firestore_client import get_db
from Utils.firestoreHelpers import addDoc, updateDoc


async def updateBillStatus(uid: str, newStatus: str) -> None:
    await updateDoc("BillData", uid, {"status": newStatus})


async def updateMonthlyRunningUnits(uid: str, newReading: int) -> None:
    await updateDoc("BillData", uid, {"monthlyRunningUnits": newReading})


async def saveBillBreakdown(uid: str, billResult: dict) -> str:
    doc = {
        "uid": uid,
        "createdAt": datetime.now(timezone.utc),
        **billResult,
    }
    return await addDoc("Readings", doc)


async def persistBillCalculation(
    uid: str,
    newReading: int,
    billResult: dict,
    newStatus: str | None = None,
) -> str:
    """
    Atomically update BillData (monthlyRunningUnits and optional status)
    and create the new Readings document in a single Firestore write batch.
    """
    db = get_db()
    batch = db.batch()

    billDataRef = db.collection("BillData").document(uid)
    billDataUpdate: dict = {"monthlyRunningUnits": newReading}
    if newStatus:
        billDataUpdate["status"] = newStatus
    batch.update(billDataRef, billDataUpdate)

    readingRef = db.collection("Readings").document()
    batch.set(readingRef, {
        "uid": uid,
        "createdAt": datetime.now(timezone.utc),
        **billResult,
    })

    await batch.commit()
    return readingRef.id
