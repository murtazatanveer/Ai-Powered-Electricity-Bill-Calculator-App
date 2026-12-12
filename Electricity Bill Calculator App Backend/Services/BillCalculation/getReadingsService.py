# Services/BillCalculation/getReadingsService.py
from Configuration.firestore_client import get_db


async def getReadingsByUid(
    uid: str,
    limit: int = 5,
    lastDocId: str | None = None,
) -> list[dict]:
    """
    Fetch Readings documents for a user, sorted newest → oldest (bounded by limit).
    Supports cursor-based pagination via optional lastDocId.
    Returns only the fields needed by the client.
    """
    db = get_db()
    query = (
        db.collection("Readings")
        .where("uid", "==", uid)
        .order_by("createdAt", direction="DESCENDING")
    )

    if lastDocId:
        last_snap = await db.collection("Readings").document(lastDocId).get()
        if last_snap.exists and last_snap.to_dict().get("uid") == uid:
            query = query.start_after(last_snap)

    query = query.limit(limit)
    results = []
    async for doc in query.stream():
        d = doc.to_dict()
        createdAt = d.get("createdAt")

        results.append({
            "docId": doc.id,
            "createdAt": createdAt.isoformat() if createdAt else None,
            "consumedUnits": d.get("consumedUnits"),
            "status": d.get("status"),
            "totalBill": d.get("totalBill"),
        })
    return results
