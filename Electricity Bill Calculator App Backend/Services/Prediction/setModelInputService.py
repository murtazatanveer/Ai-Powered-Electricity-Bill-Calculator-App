# Services/Prediction/setModelInputService.py
from datetime import datetime, timezone

from Services.Shared.modelInputHelper import invalidateModelInputCache
from Utils.firestoreHelpers import setDoc


async def saveModelInput(uid: str, data: dict) -> None:
    await setDoc("ModelInputs", uid, {**data, "updatedAt": datetime.now(timezone.utc)})
    await invalidateModelInputCache(uid)
