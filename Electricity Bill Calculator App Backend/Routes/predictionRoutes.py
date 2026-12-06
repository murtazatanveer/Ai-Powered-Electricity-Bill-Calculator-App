# Routes/predictionRoutes.py
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from Dependencies.checkBillingCycle import checkBillingCycle
from Dependencies.verifyAuthToken import verifyToken
from Models.mlInputModel import ModelInput,ModelInputUpdate
from Controllers.predictionController import (
    handlePredictBill,
    handleSetModelInput,
    handleUpdateModelInput
)


router = APIRouter(
    prefix="/ml-model",
    tags=["ML Model Prediction"],
    dependencies=[Depends(checkBillingCycle)],
)


@router.get("")
async def predictBill(
    FPA: Annotated[float, Query(ge=0)] = 0.0,
    QTA: Annotated[float, Query(ge=0)] = 0.0,
    decoded: dict = Depends(verifyToken),
):
    return await handlePredictBill(decoded, fpa=FPA, qta=QTA)


@router.post("/set-model-input")
async def setModelInput(
    modelInput: ModelInput,
    decoded: dict = Depends(verifyToken),
):
    return await handleSetModelInput(modelInput, decoded)

@router.put("/update-model-input")
async def updateModelInput(
    modelInput: ModelInputUpdate,
    decoded: dict = Depends(verifyToken),
):
    return await handleUpdateModelInput(modelInput, decoded)