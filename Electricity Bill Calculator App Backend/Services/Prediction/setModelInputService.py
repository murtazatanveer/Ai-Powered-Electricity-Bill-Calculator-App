# Services/Prediction/setModelInputService.py
from Utils.firestoreHelpers import setDoc


async def saveModelInput(uid: str, data: dict) -> None:
    await setDoc("ModelInputs", uid, data)
