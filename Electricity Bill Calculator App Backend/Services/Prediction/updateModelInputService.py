# Services/Prediction/updateModelInputService.py
from Utils.firestoreHelpers import updateDoc


async def mergeModelInput(uid: str, partialData: dict) -> None:
    await updateDoc("ModelInputs", uid, partialData)
