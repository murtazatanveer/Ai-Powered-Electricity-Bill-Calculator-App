# Services/BillCalculation/getReadingByIdService.py
from Utils.firestoreHelpers import getDoc


async def getReadingById(docId: str) -> dict | None:
    """Fetch a single Reading document by ID. Returns None if missing."""
    doc = await getDoc("Readings", docId)
    if doc is None:
        return None

    createdAt = doc.get("createdAt")
    if createdAt:
        doc["createdAt"] = createdAt.isoformat()

    return doc
