# Services/BillCalculation/getReadingsService.py
from Configuration.firestore_client import get_db


async def getReadingsByUid(uid: str, limit: int = 50) -> list[dict]:
    """
    Fetch Readings documents for a user, sorted newest → oldest (bounded by limit).
    Returns only the fields needed by the client.
    """
    db = get_db()
    query = (
        db.collection("Readings")
        .where("uid", "==", uid)
        .order_by("createdAt", direction="DESCENDING")
        .limit(limit)
    )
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
