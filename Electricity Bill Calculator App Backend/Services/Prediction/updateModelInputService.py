# Services/Prediction/updateModelInputService.py
from datetime import datetime, timezone

from Services.Shared.modelInputHelper import invalidateModelInputCache
from Utils.firestoreHelpers import updateDoc


async def mergeModelInput(uid: str, partialData: dict) -> None:
    await updateDoc("ModelInputs", uid, {**partialData, "updatedAt": datetime.now(timezone.utc)})
    await invalidateModelInputCache(uid)
