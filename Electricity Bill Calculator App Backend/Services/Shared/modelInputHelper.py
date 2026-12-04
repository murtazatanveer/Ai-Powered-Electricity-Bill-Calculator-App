# Services/Shared/modelInputHelper.py
from Utils.firestoreHelpers import docExists, getDoc


async def modelInputExists(uid: str) -> bool:
    return await docExists("ModelInputs", uid)


async def getModelInput(uid: str) -> dict | None:
    return await getDoc("ModelInputs", uid)
