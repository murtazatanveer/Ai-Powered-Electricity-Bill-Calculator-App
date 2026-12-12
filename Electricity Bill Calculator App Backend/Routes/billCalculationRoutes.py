from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Path, Query, UploadFile

from Dependencies.checkBillingCycle import checkBillingCycle
from Dependencies.rateLimiter import rateLimitUid
from Dependencies.verifyAuthToken import verifyToken
from Models.billcalculationModels import BillCalculation
from Controllers.billCalculationController import (
    handleCalculateBill,
    handleDeleteReading,
    handleGetReadingById,
    handleGetReadings,
    handleGetTariffRates,
    handleMeterReading,
)


router = APIRouter(prefix="/bill-calculation", tags=["Bill Calculation"])


# 1. Specific paths first
@router.post(
    "",
    dependencies=[Depends(rateLimitUid("bill_calc", 5, 15, 60)), Depends(checkBillingCycle)],
)
async def calculateBill(
    bill: BillCalculation,
    decoded: dict = Depends(verifyToken),
):
    return await handleCalculateBill(bill, decoded)


@router.get(
    "/get-readings",
    dependencies=[Depends(rateLimitUid("data_reads", 15, 45, 60)), Depends(checkBillingCycle)],
)
async def getReadingsRoute(
    limit: Annotated[int, Query(ge=1, le=15)] = 5,
    lastDocId: Annotated[str | None, Query()] = None,
    decoded: dict = Depends(verifyToken),
):
    return await handleGetReadings(decoded, limit=limit, lastDocId=lastDocId)

@router.get(
    "/get-tariffrates",
    dependencies=[Depends(rateLimitUid("data_reads", 15, 45, 60)), Depends(checkBillingCycle)],
)
async def getTariffRatesRoute(decoded: dict = Depends(verifyToken)):
    return await handleGetTariffRates()

@router.get(
    "/{docId}",
    dependencies=[Depends(rateLimitUid("data_reads", 15, 45, 60)), Depends(checkBillingCycle)],
)
async def getReadingByIdRoute(
    docId: Annotated[str,Path(...,description="Enter Firestore Doc Id")],
    decoded: dict = Depends(verifyToken),
):
    return await handleGetReadingById(docId, decoded)

@router.delete(
    "/{docId}",
    dependencies=[Depends(rateLimitUid("bill_calc", 5, 15, 60)), Depends(checkBillingCycle)],
)
async def deleteReadingRoute(
    docId: Annotated[str,Path(...,description="Enter Firestore Doc Id")],
    decoded: dict = Depends(verifyToken),
):
    return await handleDeleteReading(docId, decoded)


@router.post(
    "/meter-reading",
    dependencies=[Depends(rateLimitUid("bill_calc", 5, 15, 60, ocrDailyCap=True)), Depends(checkBillingCycle)],
)
async def meterReadingRoute(
    billImage: UploadFile = File(...),
    FPA: Annotated[float, Form(ge=0)] = 0.0,
    QTA: Annotated[float, Form(ge=0)] = 0.0,
    decoded: dict = Depends(verifyToken),
):
    return await handleMeterReading(
        billImage=billImage,
        fpa=FPA,
        qta=QTA,
        decoded=decoded,
    )

