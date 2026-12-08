# Routes/billDataRoutes.py
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, Query, UploadFile

from Dependencies.checkBillingCycle import checkBillingCycle
from Dependencies.rateLimiter import rateLimitUid
from Dependencies.verifyAuthToken import verifyToken
from Controllers.billDataController import (
    handleBillData,
    handleGetBillData,
    handleImageCycleUpdate,
    handleManualCycleUpdate,
)
from Models.billDataModels import (
    ConsumerStatus,
    DiscoType,
    ManualMonthCycleEntry,
    MeterPhase,
)


router = APIRouter(prefix="/bill-data",tags=["Bill Data"])


@router.post(
    "",
    dependencies=[Depends(rateLimitUid("bill_data", 5, 15, 120, ocrDailyCap=True))],
)
async def setBillData(
    disco: Annotated[DiscoType, Form(...)],
    status: Annotated[ConsumerStatus, Form(...)],
    meterPhase: Annotated[MeterPhase, Form(...)],
    billImage: UploadFile = File(...),
    oneYearPassed: Annotated[bool, Query()] = False,
    decoded: dict = Depends(verifyToken),
):
    return await handleBillData(
        billImage=billImage,
        disco=disco,
        status=status,
        meterPhase=meterPhase,
        decoded=decoded,
        oneYearPassed=oneYearPassed,
    )


@router.get(
    "/get-bill-data",
    dependencies=[Depends(rateLimitUid("data_reads", 15, 45, 60)), Depends(checkBillingCycle)],
)
async def getBillDataRoute(decoded: dict = Depends(verifyToken)):
    return await handleGetBillData(decoded)


@router.post(
    "/months-cycle-data/manual",
    dependencies=[Depends(rateLimitUid("bill_data", 5, 15, 120))],
)
async def manualMonthsCycleDataRoute(
    entries: list[ManualMonthCycleEntry],
    decoded: dict = Depends(verifyToken),
):
    return await handleManualCycleUpdate(entries=entries, decoded=decoded)


@router.post(
    "/months-cycle-data/image",
    dependencies=[Depends(rateLimitUid("bill_data", 5, 15, 120, ocrDailyCap=True))],
)
async def imageBillCycleDataRoute(
    billImage: UploadFile = File(...),
    decoded: dict = Depends(verifyToken),
):
    return await handleImageCycleUpdate(billImage=billImage, decoded=decoded)
