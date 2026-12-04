# Services/BillData/getBillDataService.py
from Utils.firestoreHelpers import getDoc


async def getBillData(uid: str) -> dict | None:
    """Fetch the BillData document for a user. Returns None if missing."""
    return await getDoc("BillData", uid)
