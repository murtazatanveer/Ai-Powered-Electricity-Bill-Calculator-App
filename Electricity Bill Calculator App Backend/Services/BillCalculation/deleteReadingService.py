# Services/BillCalculation/deleteReadingService.py
from Configuration.firestore_client import get_db
from Utils.firestoreHelpers import getDoc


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

        # 3) Compute rollback fields for BillData
        billData = await getDoc("BillData", uid)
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
            batch.update(db.collection("BillData").document(uid), billDataUpdate)
        await batch.commit()

        return True, ""

    except Exception:
        return False, "Failed to delete reading"
