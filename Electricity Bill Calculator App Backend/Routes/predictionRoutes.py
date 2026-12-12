# Routes/predictionRoutes.py
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from Dependencies.checkBillingCycle import checkBillingCycle
from Dependencies.rateLimiter import rateLimitUid
from Dependencies.verifyAuthToken import verifyToken
from Models.mlInputModel import ModelInput,ModelInputUpdate
from Controllers.predictionController import (
    handlePredictBill,
    handleSetModelInput,
    handleUpdateModelInput,
    handleGetModelInputs,
)


router = APIRouter(prefix="/ml-model", tags=["ML Model Prediction"])


@router.get(
    "",
    dependencies=[Depends(rateLimitUid("ml_recs", 10, 30, 60)), Depends(checkBillingCycle)],
)
async def predictBill(
    FPA: Annotated[float, Query(ge=0)] = 0.0,
    QTA: Annotated[float, Query(ge=0)] = 0.0,
    decoded: dict = Depends(verifyToken),
):
    return await handlePredictBill(decoded, fpa=FPA, qta=QTA)


@router.post(
    "/set-model-input",
    dependencies=[Depends(rateLimitUid("model_inputs", 5, 15, 60)), Depends(checkBillingCycle)],
)
async def setModelInput(
    modelInput: ModelInput,
    decoded: dict = Depends(verifyToken),
):
    return await handleSetModelInput(modelInput, decoded)

@router.put(
    "/update-model-input",
    dependencies=[Depends(rateLimitUid("model_inputs", 5, 15, 60)), Depends(checkBillingCycle)],
)
async def updateModelInput(
    modelInput: ModelInputUpdate,
    decoded: dict = Depends(verifyToken),
):
    return await handleUpdateModelInput(modelInput, decoded)


@router.get(
    "/get-model-inputs",
    dependencies=[Depends(rateLimitUid("model_inputs", 10, 30, 60)), Depends(checkBillingCycle)],
)
async def getModelInputs(
    decoded: dict = Depends(verifyToken),
):
    return await handleGetModelInputs(decoded)