# Services/BillCalculation/calculateBillService.py
from datetime import datetime, timezone

from Configuration.firestore_client import get_db
from Services.BillData.getBillDataService import invalidateBillDataCache
from Utils.firestoreHelpers import addDoc, updateDoc


async def updateBillStatus(uid: str, newStatus: str) -> None:
    await updateDoc("BillData", uid, {"status": newStatus, "updatedAt": datetime.now(timezone.utc)})
    await invalidateBillDataCache(uid)


async def updateMonthlyRunningUnits(uid: str, newReading: int) -> None:
    await updateDoc("BillData", uid, {"monthlyRunningUnits": newReading, "updatedAt": datetime.now(timezone.utc)})
    await invalidateBillDataCache(uid)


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
    nowUtc = datetime.now(timezone.utc)
    billDataUpdate: dict = {"monthlyRunningUnits": newReading, "updatedAt": nowUtc}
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
    await invalidateBillDataCache(uid)
    return readingRef.id
