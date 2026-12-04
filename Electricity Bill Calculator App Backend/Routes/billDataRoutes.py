# Routes/billDataRoutes.py
from typing import Annotated

from fastapi import APIRouter, Depends, File, Form, UploadFile

from Dependencies.verifyAuthToken import verifyToken
from Controllers.billDataController import handleBillData,handleGetBillData
from Models.billDataModels import ConsumerStatus, DiscoType, MeterPhase


router = APIRouter(prefix="/bill-data",tags=["Bill Data"])


@router.post("")
async def setBillData(
    disco: Annotated[DiscoType, Form(...)],
    status: Annotated[ConsumerStatus, Form(...)],
    meterPhase: Annotated[MeterPhase, Form(...)],
    billImage: UploadFile = File(...),
    decoded: dict = Depends(verifyToken),
):
    return await handleBillData(
        billImage=billImage,
        disco=disco,
        status=status,
        meterPhase=meterPhase,
        decoded=decoded,
    )


@router.get("/get-bill-data")
async def getBillDataRoute(decoded: dict = Depends(verifyToken)):
    return await handleGetBillData(decoded)