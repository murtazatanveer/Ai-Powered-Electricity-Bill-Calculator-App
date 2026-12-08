# Services/BillCalculation/deleteReadingService.py
import calendar
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from Configuration.firestore_client import get_db
from Services.BillData.getBillDataService import invalidateBillDataCache
from Utils.firestoreHelpers import getDoc

PKT = ZoneInfo("Asia/Karachi")
OUTSIDE_CYCLE_ERROR = "Only readings from your current monthly billing cycle can be deleted."


def _currentCycleRange(readingDate: int, today: date) -> tuple[date, date]:
    """Return inclusive (cycleStart, cycleEnd) for the current monthly cycle."""
    if today.day > readingDate:
        prevYear, prevMonth = today.year, today.month
        endYear, endMonth = (today.year + 1, 1) if today.month == 12 else (today.year, today.month + 1)
    else:
        prevYear, prevMonth = (today.year - 1, 12) if today.month == 1 else (today.year, today.month - 1)
        endYear, endMonth = today.year, today.month

    prevDay = min(readingDate, calendar.monthrange(prevYear, prevMonth)[1])
    endDay = min(readingDate, calendar.monthrange(endYear, endMonth)[1])
    cycleStart = date(prevYear, prevMonth, prevDay) + timedelta(days=1)
    cycleEnd = date(endYear, endMonth, endDay)
    return cycleStart, cycleEnd


def _isReadingInCurrentCycle(createdAt: object, readingDate: object, today: date) -> bool:
    if not isinstance(createdAt, datetime) or readingDate is None:
        return False
    try:
        rDay = int(readingDate)
    except (TypeError, ValueError):
        return False
    if not 1 <= rDay <= 31:
        return False

    dtUtc = createdAt if createdAt.tzinfo is not None else createdAt.replace(tzinfo=timezone.utc)
    readingPktDate = dtUtc.astimezone(PKT).date()
    cycleStart, cycleEnd = _currentCycleRange(rDay, today)
    return cycleStart <= readingPktDate <= cycleEnd


async def deleteReading(docId: str, uid: str) -> tuple[bool, str]:
    """
    Delete the user's latest Reading document by ID (if owned by user)
    and atomically roll back BillData:
      - monthlyRunningUnits to the previous remaining reading (or cycle baseline)
      - status to previousStatus if this reading changed it

    Returns (deleted, errorMessage).
    """
    try:
        db = get_db()

        # 1) Verify ownership + existence
        existing = await getDoc("Readings", docId)
        if existing is None or existing.get("uid") != uid:
            return False, "Reading not found"

        # 2) Fetch top 2 readings (newest first) to verify this is the latest
        #    and determine the rollback reading in one query
        query = (
            db.collection("Readings")
            .where("uid", "==", uid)
            .order_by("createdAt", direction="DESCENDING")
            .limit(2)
        )
        recentDocs = [doc async for doc in query.stream()]
        if not recentDocs or recentDocs[0].id != docId:
            return False, "Only the latest reading can be deleted."

        # 3) Verify reading belongs to the user's current monthly billing cycle (PKT)
        billData = await getDoc("BillData", uid)
        if billData is None or not _isReadingInCurrentCycle(
            existing.get("createdAt"),
            billData.get("readingDate"),
            datetime.now(PKT).date(),
        ):
            return False, OUTSIDE_CYCLE_ERROR

        # 4) Compute rollback fields for BillData
        billDataUpdate: dict = {}

        if billData is not None:
            unitsPresentReading = billData.get("unitsPresentReading", 0)
            if len(recentDocs) > 1:
                prevConsumed = recentDocs[1].to_dict().get("consumedUnits")
                if isinstance(prevConsumed, (int, float)):
                    billDataUpdate["monthlyRunningUnits"] = unitsPresentReading + prevConsumed
                else:
                    billDataUpdate["monthlyRunningUnits"] = unitsPresentReading
            else:
                billDataUpdate["monthlyRunningUnits"] = unitsPresentReading

            if existing.get("statusUpdated") and existing.get("previousStatus"):
                billDataUpdate["status"] = existing["previousStatus"]

        # 4) Commit deletion + BillData rollback atomically
        batch = db.batch()
        batch.delete(db.collection("Readings").document(docId))
        if billDataUpdate:
            billDataUpdate["updatedAt"] = datetime.now(timezone.utc)
            batch.update(db.collection("BillData").document(uid), billDataUpdate)
        await batch.commit()
        if billDataUpdate:
            await invalidateBillDataCache(uid)

        return True, ""

    except Exception:
        return False, "Failed to delete reading"
